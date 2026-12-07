import { useEffect, useState } from "react";
import { BrickArt } from "./BrickArt";

const SLIDE_MS = 15_000;

/** A new random order, whose first image is never `last`: no image shows twice in a row. */
function shuffle(images: readonly string[], last?: string): string[] {
  const order = [...images];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  if (order.length > 1 && order[0] === last) [order[0], order[1]] = [order[1]!, order[0]!];
  return order;
}

/** Every image of `images` in turn, in a random order, one every 15 s; decorative. */
export function ArtSlideshow({ images }: { images: readonly string[] }) {
  const [order, setOrder] = useState(() => shuffle(images));
  const [index, setIndex] = useState(0);

  useEffect(() => {
    // Fetched now, so a slide never shows an empty frame while it loads.
    for (const src of images) new Image().src = src;
  }, [images]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (index + 1 < order.length) {
        setIndex(index + 1);
      } else {
        setOrder(shuffle(images, order[index]));
        setIndex(0);
      }
    }, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [images, order, index]);

  return <BrickArt src={order[index]} />;
}
