"use client";
import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import ImageContainer from "@/components/Containers/ImageContainer";
import { GalleryImage } from "@/types/Gallery";
import getGalleryImages from "@/utils/getGalleryImages";

import classes from "./GalleryPage.module.scss";

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);

  const fetchImages = async () => {
    setIsRetrying(true);
    setError(null);
    try {
      setImages(await getGalleryImages());
    } catch (err) {
      console.error("Failed to fetch gallery images:", err);
      setError("Failed to load the gallery. Please try again.");
      setImages(null);
    } finally {
      setIsRetrying(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  return (
    <div className='page-content'>
      <h1 className='page-title'>Gallery</h1>

      {images === null && !error && (
        <Box sx={{ display: "flex", justifyContent: "center", padding: "48px" }}>
          <CircularProgress color='secondary' size={60} />
        </Box>
      )}

      {error && (
        <Box sx={{ textAlign: "center", padding: "24px" }}>
          <Typography>{error}</Typography>
          <Button
            variant='contained'
            onClick={fetchImages}
            disabled={isRetrying}
            sx={{ marginTop: "12px" }}>
            {isRetrying ? "Retrying..." : "Retry"}
          </Button>
        </Box>
      )}

      {images && images.length === 0 && !error && (
        <Box sx={{ textAlign: "center", padding: "24px" }}>
          <Typography>No images to display.</Typography>
        </Box>
      )}

      {images && images.length > 0 && (
        <div className={classes["gallery-container"]}>
          {images.map((image: GalleryImage, i: number) => {
            return (
              <ImageContainer
                key={image.id}
                src={image.src}
                alt={`portfolio-image-${i}`}
                style={{
                  opacity: 0,
                  animation: "fadeIn .3s ease-in-out forwards",
                  animationDelay: `${Math.min(i, 12) * 0.25 + 0.5}s`,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
