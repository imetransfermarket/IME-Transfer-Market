"use client";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Crop, ZoomIn, RotateCw } from "lucide-react";
import Cropper from "react-easy-crop";

interface ImageCropperProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tempImage: string | null;
  crop: { x: number; y: number };
  zoom: number;
  rotation: number;
  onCropChange: (crop: { x: number; y: number }) => void;
  onZoomChange: (zoom: number) => void;
  onRotationChange: (rotation: number) => void;
  onCropComplete: (_: any, croppedAreaPixels: any) => void;
  onReset: () => void;
  onCancel: () => void;
  onSave: () => void;
}

export function ImageCropper({
  open,
  onOpenChange,
  tempImage,
  crop,
  zoom,
  rotation,
  onCropChange,
  onZoomChange,
  onRotationChange,
  onCropComplete,
  onReset,
  onCancel,
  onSave,
}: ImageCropperProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-slate-900 border-slate-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Crop className="w-5 h-5" />
            Sesuaikan Logo Fraksi
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Geser, zoom, dan putar untuk menyesuaikan posisi logo. Pastikan
            logo terlihat pas di lingkaran.
          </DialogDescription>
        </DialogHeader>

        {tempImage && (
          <div className="space-y-4 mt-4">
            {/* Cropper Area */}
            <div className="relative w-full h-64 bg-slate-800 rounded-lg overflow-hidden">
              <Cropper
                image={tempImage}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={1}
                onCropChange={onCropChange}
                onZoomChange={onZoomChange}
                onRotationChange={onRotationChange}
                onCropComplete={onCropComplete}
                cropShape="round"
                showGrid={false}
              />
            </div>

            {/* Controls */}
            <div className="space-y-4">
              {/* Zoom Control */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <ZoomIn className="w-4 h-4" />
                  <span>Zoom</span>
                </div>
                <Slider
                  value={[zoom]}
                  onValueChange={(value) => onZoomChange(value[0])}
                  min={1}
                  max={3}
                  step={0.1}
                  className="w-full"
                />
              </div>

              {/* Rotation Control */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <RotateCw className="w-4 h-4" />
                  <span>Rotasi</span>
                </div>
                <Slider
                  value={[rotation]}
                  onValueChange={(value) => onRotationChange(value[0])}
                  min={0}
                  max={360}
                  step={1}
                  className="w-full"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={onReset}
                className="border-slate-700 text-white hover:bg-slate-800"
              >
                Reset
              </Button>
              <Button
                variant="outline"
                onClick={onCancel}
                className="border-slate-700 text-white hover:bg-slate-800"
              >
                Batal
              </Button>
              <Button
                onClick={onSave}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Simpan Logo
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
