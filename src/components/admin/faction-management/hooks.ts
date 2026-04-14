"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Faction } from "./types";

export function useFactions() {
  const [factions, setFactions] = useState<Faction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFactions = async () => {
    console.log("Fetching factions...");
    const { data, error } = await supabase
      .from("factions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching factions:", error);
    } else {
      console.log("Fetched factions:", data?.length || 0, "items");
      setFactions(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFactions();
  }, []);

  const handleDelete = async (factionId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus fraksi ini?")) return;

    const { error } = await supabase
      .from("factions")
      .delete()
      .eq("id", factionId);

    if (error) {
      console.error("Error deleting faction:", error);
      toast.error("Gagal menghapus fraksi: " + error.message);
      return;
    }

    await fetchFactions();
    toast.success("Fraksi berhasil dihapus!");
  };

  return {
    factions,
    loading,
    fetchFactions,
    handleDelete,
    setLoading,
  };
}

export function useFactionForm(
  fetchFactions: () => Promise<void>,
  setIsModalOpen: (open: boolean) => void,
) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingFaction, setEditingFaction] = useState<Faction | null>(null);
  const [factionName, setFactionName] = useState("");
  const [factionCategory, setFactionCategory] = useState("");
  const [factionLogo, setFactionLogo] = useState<string | null>(null);
  const [factionDescription, setFactionDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Image cropper states
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const onCropComplete = useCallback((_: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const getCroppedImage = async () => {
    if (!tempImage || !croppedAreaPixels) return;

    const canvas = document.createElement("canvas");
    const image = new Image();
    image.src = tempImage;
    await new Promise((resolve) => (image.onload = resolve));

    canvas.width = croppedAreaPixels.width;
    canvas.height = croppedAreaPixels.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);

    ctx.drawImage(
      image,
      croppedAreaPixels.x,
      croppedAreaPixels.y,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
      0,
      0,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
    );

    const croppedImage = canvas.toDataURL("image/jpeg", 0.8);
    setFactionLogo(croppedImage);
    setCropModalOpen(false);
    setTempImage(null);
  };

  const resetCrop = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
  };

  const resetForm = () => {
    setFactionName("");
    setFactionCategory("");
    setFactionLogo(null);
    setFactionDescription("");
    setIsEditMode(false);
    setEditingFaction(null);
    setTempImage(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setCroppedAreaPixels(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (faction: Faction) => {
    setIsEditMode(true);
    setEditingFaction(faction);
    setFactionName(faction.name);
    setFactionCategory(faction.type);
    setFactionLogo(faction.logo);
    setFactionDescription(faction.description || "");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempImage(reader.result as string);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setRotation(0);
        setCropModalOpen(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    if (!factionName.trim()) {
      toast.error("Nama fraksi wajib diisi!");
      return false;
    }
    if (!factionCategory) {
      toast.error("Kategori fraksi wajib dipilih!");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    if (isSubmitting) {
      console.log("Already submitting, returning");
      return;
    }

    setIsSubmitting(true);
    console.log("Submitting faction form...");

    let timeoutId: NodeJS.Timeout | undefined;

    try {
      if (factionLogo && factionLogo.length > 500000) {
        console.warn("Logo size is large:", factionLogo.length);
      }

      // Set safety timeout to force reset state after 15 seconds
      timeoutId = setTimeout(() => {
        console.log("Safety timeout triggered - forcing reset");
        setIsSubmitting(false);
        toast.error("Waktu habis saat menyimpan. Coba lagi.");
      }, 15000);

      if (isEditMode && editingFaction) {
        console.log("Updating faction:", editingFaction.id);
        const { error } = await supabase
          .from("factions")
          .update({
            name: factionName,
            type: factionCategory,
            logo: factionLogo || "/default-faction.png",
            description: factionDescription || null,
          })
          .eq("id", editingFaction.id);

        if (error) {
          console.error("Error updating faction:", error);
          toast.error("Gagal mengupdate fraksi: " + error.message);
          clearTimeout(timeoutId);
          setIsSubmitting(false);
          return;
        }
        toast.success("Fraksi berhasil diupdate!");
      } else {
        console.log("Creating new faction");
        const { error } = await supabase.from("factions").insert({
          name: factionName,
          type: factionCategory,
          logo: factionLogo || "/default-faction.png",
          color: "#666666",
          description: factionDescription || null,
        });

        if (error) {
          console.error("Error creating faction:", error);
          toast.error("Gagal membuat fraksi: " + error.message);
          clearTimeout(timeoutId);
          setIsSubmitting(false);
          return;
        }
        console.log("Faction created successfully");
        toast.success("Fraksi berhasil dibuat!");
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
      console.log("Starting fetch factions after save...");

      try {
        await Promise.race([
          fetchFactions(),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Fetch timeout")), 10000),
          ),
        ]);
        console.log("Fetch factions completed");
      } catch (fetchErr) {
        console.log("Fetch timeout or error:", fetchErr);
      }

      timeoutId && clearTimeout(timeoutId);
      handleCloseModal();
    } catch (err: any) {
      timeoutId && clearTimeout(timeoutId);
      console.error("Unexpected error:", err);
      toast.error("Terjadi kesalahan saat menyimpan fraksi");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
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
    croppedAreaPixels,
    setFactionName,
    setFactionCategory,
    setFactionLogo,
    setFactionDescription,
    setIsEditMode,
    setEditingFaction,
    setCropModalOpen,
    setCrop,
    setZoom,
    setRotation,
    setCroppedAreaPixels,
    setTempImage,
    onCropComplete,
    getCroppedImage,
    resetCrop,
    resetForm,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseModal,
    handleLogoUpload,
    validateForm,
    handleSubmit,
  };
}
