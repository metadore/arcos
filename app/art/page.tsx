import React from 'react';
import ArtMagazineClient from './ArtMagazineClient';
import { getLocalArtPlates } from './getArtPlates';

export default function ArtPage() {
  const plates = getLocalArtPlates();
  return <ArtMagazineClient initialPlates={plates} />;
}
