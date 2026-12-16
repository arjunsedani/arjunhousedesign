"""Convert dark, axis-aligned wall bands to OBJ. See --help for calibration."""

import argparse
import math
from pathlib import Path

import cv2
import numpy as np


def load(path, page, dpi):
    if path.suffix.lower() == '.pdf':
        import pymupdf

        with pymupdf.open(path) as document:
            if not 1 <= page <= len(document):
                raise ValueError('Page number outside document')
            pix = document[page - 1].get_pixmap(dpi=dpi, colorspace=pymupdf.csGRAY, alpha=False)
            return np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width).copy()
    image = cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)
    if image is None:
        raise ValueError(f'Cannot read {path}')
    return image


def detect(image, width, length):
    _, ink = cv2.threshold(image, 0, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)
    def opened(shape):
        return cv2.morphologyEx(ink, cv2.MORPH_OPEN, np.ones(shape, np.uint8))
    return opened((width, length)) | opened((length, width))


def rectangles(mask):
    active = {}
    for row_index, row in enumerate(mask):
        edges = np.flatnonzero(np.diff(np.r_[False, row != 0, False]))
        spans = set(zip(edges[::2], edges[1::2]))
        for span in active.keys() - spans:
            yield *span, active.pop(span), row_index
        for span in spans:
            active.setdefault(span, row_index)
    for span, start in active.items():
        yield *span, start, len(mask)


def export(path, mask, scale, height):
    with path.open('w', encoding='ascii') as output:
        def box(left, right, top, bottom, low, high):
            for level in (low, high):
                for column, row in ((left, top), (right, top), (right, bottom), (left, bottom)):
                    output.write(f'v {column*scale:.6f} {level:.6f} {row*scale:.6f}\n')
            for face in ('-8 -7 -6 -5', '-1 -2 -3 -4', '-8 -4 -3 -7', '-7 -3 -2 -6', '-6 -2 -1 -5', '-5 -1 -4 -8'):
                output.write(f'f {face}\n')
        output.write('# metres; Y up\no Floor\n')
        box(0, mask.shape[1], 0, mask.shape[0], -.10, 0)
        output.write('o Walls\n')
        for left, right, top, bottom in rectangles(mask):
            box(left, right, top, bottom, 0, height)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path)
    parser.add_argument('--page', type=int, default=1)
    parser.add_argument('--dpi', type=int, default=200, help='PDF rasterization resolution')
    parser.add_argument('--reference-image', type=Path, help='Write the unmodified page as PNG and stop (measure pixels here)')
    parser.add_argument('--scale', type=float, nargs=2, metavar=('PIXELS', 'METRES'), help='Length of the same known span in pixels and real metres')
    parser.add_argument('--crop', type=int, nargs=4, metavar=('LEFT', 'TOP', 'RIGHT', 'BOTTOM'), help='Plan bounds on the reference image in pixels')
    parser.add_argument('--min-width', type=float, default=.075, help='Minimum filled wall band thickness in metres')
    parser.add_argument('--min-length', type=float, default=.50, help='Minimum continuous wall segment length in metres')
    parser.add_argument('--height', type=float, default=2.8, help='Wall height in metres')
    parser.add_argument('--out', type=Path, default=Path('model.obj'))
    args = parser.parse_args()
    if args.dpi <= 0:
        parser.error('DPI must be positive')
    image = load(args.input, args.page, args.dpi)
    if args.reference_image:
        if not cv2.imwrite(str(args.reference_image), image):
            raise OSError('Could not write reference image')
        return
    if not args.scale or not all(math.isfinite(value) and value > 0 for value in (*args.scale, args.min_width, args.min_length, args.height)):
        parser.error('Provide --scale PIXELS METRES and positive finite dimensions')
    if args.crop:
        left, top, right, bottom = args.crop
        if not (0 <= left < right <= image.shape[1] and 0 <= top < bottom <= image.shape[0]):
            parser.error('Crop must lie inside the reference image')
        image = image[top:bottom, left:right]
    scale = args.scale[1] / args.scale[0]
    width, length = (max(1, round(value / scale)) for value in (args.min_width, args.min_length))
    if max(width, length) > max(image.shape):
        parser.error('Detection kernel exceeds image size; check scale and dimensions')
    mask = detect(image, width, length)
    overlay = cv2.cvtColor(image, cv2.COLOR_GRAY2BGR)
    overlay[mask != 0] = (50, 60, 245)
    preview = args.out.with_suffix('.walls.png')
    if not cv2.imwrite(str(preview), overlay):
        raise OSError('Could not write detection preview')
    if not np.any(mask):
        parser.error(f'No wall bands detected. Check {preview}, scale and thresholds.')
    export(args.out, mask, scale, args.height)
    print(f'Wrote {args.out}; review red wall bands in {preview}')


if __name__ == '__main__':
    main()