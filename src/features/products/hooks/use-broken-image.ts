import { useState } from 'react';

export function useBrokenImage(
  imageId: string | undefined,
): [isBroken: boolean, markBroken: () => void] {
  const [isBroken, setIsBroken] = useState(false);
  const [prevImageId, setPrevImageId] = useState(imageId);

  if (imageId !== prevImageId) {
    setPrevImageId(imageId);
    setIsBroken(false);
  }

  return [isBroken, () => setIsBroken(true)];
}
