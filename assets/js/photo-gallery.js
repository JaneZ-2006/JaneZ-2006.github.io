const gallery = document.querySelector('.photo-gallery');
const photos = Array.from(gallery.children, (link) => {
  const image = link.querySelector('img');
  const ratio = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
  link.style.setProperty('--photo-ratio', ratio);
  return { link, ratio };
});
const gap = parseFloat(getComputedStyle(gallery).columnGap);
const wideRows = gallery.dataset.wideRows.split(',').map(Number);
const narrowRows = gallery.dataset.narrowRows.split(',').map(Number);
let previousWidth = 0;

new ResizeObserver(([entry]) => {
  const width = entry.contentRect.width;
  if (!width || width === previousWidth) return;
  previousWidth = width;

  const rowSizes = width >= 560 ? wideRows : narrowRows;
  const targetHeight = Math.min(230, width / 2.8);
  const rows = document.createDocumentFragment();
  let rowStart = 0;
  let rowRatio = 0;

  for (const [index, photo] of photos.entries()) {
    rowRatio += photo.ratio;
    const count = index - rowStart + 1;
    const remaining = photos.length - index - 1;

    // Leave room for at least two photos in the last row.
    if ((count < 2 && remaining > 0) || remaining === 1) continue;

    const rowSize = rowSizes[rows.childElementCount];
    if (rowSize && count < rowSize && remaining > 0) continue;

    if (!rowSize && remaining > 2) {
      const height = (width - gap * (count - 1)) / rowRatio;
      const nextHeight = (width - gap * count) / (rowRatio + photos[index + 1].ratio);
      if (Math.abs(nextHeight - targetHeight) < Math.abs(height - targetHeight)) continue;
    }

    const row = document.createElement('div');
    row.className = 'photo-gallery__row';
    for (const item of photos.slice(rowStart, index + 1)) row.append(item.link);
    rows.append(row);
    rowStart = index + 1;
    rowRatio = 0;
  }

  gallery.replaceChildren(rows);
}).observe(gallery);
