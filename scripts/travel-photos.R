# Prepares the photos for the Travel page. Quarto runs this before each render.
#
# You put originals in  travel-photos/<place>/   (ignored by git, never published)
# This writes copies to assets/travel/photos/    (smaller JPEGs with no location data)
# and the list of them  assets/travel/photos.json
#
# Photos show in the order of their file names: 1.jpg, 2.heic, 3.png, ..., 10.jpg
# It uses sips, the image tool that comes with macOS, and base R only.

originals <- "travel-photos"
copies <- "assets/travel/photos"
types <- "\\.(jpe?g|png|heic|heif|webp|tiff?)$"

# Drops everything from a JPEG except the picture, its color profile and which
# way up it goes: no GPS, date, camera or captions.
clean_jpeg <- function(file) {
  b <- readBin(file, "raw", file.size(file))
  int <- function(x, little = FALSE) sum(as.integer(if (little) rev(x) else x) * 256^((length(x) - 1):0))
  stopifnot(b[1] == 0xff, b[2] == 0xd8)
  keep <- list()
  turn <- 1
  p <- 3
  repeat {
    stopifnot(b[p] == 0xff)
    marker <- as.integer(b[p + 1])
    if (marker == 0xda) break # the picture itself starts here
    size <- int(b[p + 2:3])
    part <- b[p:(p + size + 1)]
    is_app <- marker >= 0xe0 && marker <= 0xef
    if (marker == 0xe1 && size > 16 && identical(part[5:8], charToRaw("Exif"))) {
      t <- part[11:length(part)]
      little <- t[1] == 0x49
      at <- int(t[5:8], little)
      for (i in seq_len(int(t[at + 1:2], little))) {
        e <- at + 2 + (i - 1) * 12
        if (int(t[e + 1:2], little) == 0x0112) turn <- int(t[e + 9:10], little)
      }
    }
    color <- marker == 0xe2 && size > 14 && identical(part[5:15], charToRaw("ICC_PROFILE"))
    if ((!is_app && marker != 0xfe) || marker %in% c(0xe0, 0xee) || color) keep <- c(keep, list(part))
    p <- p + size + 2
  }
  exif <- if (turn %in% 2:8) as.raw(c(0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 42, 0, 0, 0, 8,
                                      0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, turn, 0, 0, 0, 0, 0, 0))
  writeBin(c(b[1:2], exif, do.call(c, keep), b[p:length(b)]), file)
}

# Makes one copy whose longer side is at most `side` pixels.
make_copy <- function(from, to, side) {
  info <- system2("sips", c("-g", "pixelWidth", "-g", "pixelHeight", shQuote(from)), stdout = TRUE, stderr = FALSE)
  longest <- max(as.integer(sub(".*: *", "", grep("pixel(Width|Height)", info, value = TRUE))))
  dir.create(dirname(to), recursive = TRUE, showWarnings = FALSE)
  part <- file.path(tempdir(), "copy.jpg") # only a cleaned file reaches the site
  unlink(part)
  system2("sips", c("-s", "format", "jpeg", "-s", "formatOptions", "80", "-Z", min(side, longest),
                    shQuote(from), "--out", shQuote(part)), stdout = FALSE, stderr = FALSE)
  clean_jpeg(part)
  stopifnot(file.copy(part, to, overwrite = TRUE))
}

prepare_place <- function(place) {
  from <- file.path(originals, place)
  to <- file.path(copies, place)
  if (dir.exists(from)) {
    files <- list.files(from)
    ok <- grepl(types, files, ignore.case = TRUE)
    for (f in files[!ok]) message("  skipped, not a photo: ", file.path(from, f))
    files <- files[ok]
    names <- gsub("^-|-$", "", gsub("[^a-z0-9]+", "-", tolower(sub("\\.[^.]*$", "", files))))
    names[names == ""] <- "photo"
    if (length(names)) names <- paste0(make.unique(names, sep = "-"), ".jpg")
    unlink(file.path(to, setdiff(list.files(to, "\\.jpg$"), names)))
    unlink(file.path(to, "small", setdiff(list.files(file.path(to, "small")), names)))
    for (i in seq_along(files)) {
      source <- file.path(from, files[i])
      out <- c(file.path(to, names[i]), file.path(to, "small", names[i]))
      changed <- max(file.info(source)$mtime, file.info(source)$ctime) # ctime also moves when a file is renamed
      if (all(file.exists(out)) && all(file.mtime(out) > changed)) next
      tryCatch({
        make_copy(source, out[1], 1600)
        make_copy(source, out[2], 500)
      }, error = function(e) {
        unlink(out)
        message("  COULD NOT READ, left out: ", source)
      })
    }
  }
  # 2 comes before 10
  done <- list.files(to, "\\.jpg$")
  key <- done
  for (n in 9:1) key <- gsub(sprintf("(?<![0-9])([0-9]{%d})(?![0-9])", n), paste0(strrep("0", 10 - n), "\\1"), key, perl = TRUE)
  done[order(key, method = "radix")]
}

# A problem here must not stop the render, so it only prints a message.
invisible(suppressWarnings(tryCatch(local({
  lines <- readLines("assets/travel/cities.json", encoding = "UTF-8")
  places <- sub('.*"folder": *"([^"]+)".*', "\\1", grep('"folder"', lines, value = TRUE))
  if (dir.exists(originals)) {
    if (!nzchar(Sys.which("sips"))) {
      message("Travel photos: this needs a Mac, so the photos were left as they are.")
      return()
    }
    for (p in places) dir.create(file.path(originals, p), showWarnings = FALSE)
    for (p in setdiff(list.dirs(originals, full.names = FALSE, recursive = FALSE), places))
      message("  no such place in assets/travel/cities.json: ", file.path(originals, p))
  }
  photos <- lapply(places, prepare_place)
  json <- paste0('  "', places, '": [', vapply(photos, function(f) paste(sprintf('"%s"', f), collapse = ", "), ""), "]")
  json <- c("{", paste0(json, c(rep(",", length(json) - 1), "")), "}")
  if (!identical(json, readLines("assets/travel/photos.json", warn = FALSE))) writeLines(json, "assets/travel/photos.json")
  message("Travel photos: ", sum(lengths(photos)), " in ", sum(lengths(photos) > 0), " places")
}), error = function(e) message("Travel photos were not updated: ", conditionMessage(e)))))
