"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { useFactions, useFactionForm } from "./hooks";
import { FactionForm } from "./components/FactionForm";
import { FactionList } from "./components/FactionList";
import { ImageCropper } from "./components/ImageCropper";

export { type Faction, type NewFactionForm, factionCategories } from "./types";

export function FactionManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { factions, loading, fetchFactions, handleDelete } = useFactions();

  const {
    isEditMode,
    editingFaction,
    factionName,
    factionCategory,
    factionLogo,
    factionDescription,
    isSubmitting,
    cropModalOpen,
    tempImage,
    crop,
    zoom,
    rotation,
    setFactionName,
    setFactionCategory,
    setFactionDescription,
    setCropModalOpen,
    setTempImage,
    setCrop,
    setZoom,
    setRotation,
    onCropComplete,
    getCroppedImage,
    resetCrop,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseModal,
    handleLogoUpload,
    handleSubmit,
  } = useFactionForm(fetchFactions, setIsModalOpen);

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-white text-xl flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-500" />
          Kelola Fraksi
          <span className="text-sm font-normal text-gray-400 bg-slate-800 px-2 py-0.5 rounded-full">
            {factions.length} fraksi
          </span>
        </CardTitle>
        <FactionForm
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          isEditMode={isEditMode}
          editingFaction={editingFaction}
          factionName={factionName}
          factionCategory={factionCategory}
          factionLogo={factionLogo}
          factionDescription={factionDescription}
          isSubmitting={isSubmitting}
          onNameChange={setFactionName}
          onCategoryChange={setFactionCategory}
          onDescriptionChange={setFactionDescription}
          onLogoUpload={handleLogoUpload}
          onOpenCreate={handleOpenCreate}
          onCloseModal={handleCloseModal}
          onSubmit={handleSubmit}
        />
      </CardHeader>

      <FactionList
        factions={factions}
        loading={loading}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      <ImageCropper
        open={cropModalOpen}
        onOpenChange={setCropModalOpen}
        tempImage={tempImage}
        crop={crop}
        zoom={zoom}
        rotation={rotation}
        onCropChange={setCrop}
        onZoomChange={setZoom}
        onRotationChange={setRotation}
        onCropComplete={onCropComplete}
        onReset={resetCrop}
        onCancel={() => {
          setCropModalOpen(false);
          setTempImage(null);
        }}
        onSave={getCroppedImage}
      />
    </Card>
  );
}
