"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Shield, Plus } from "lucide-react";
import { Faction, factionCategories } from "../types";

interface FactionFormProps {
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  isEditMode: boolean;
  editingFaction: Faction | null;
  factionName: string;
  factionCategory: string;
  factionLogo: string | null;
  factionDescription: string;
  isSubmitting: boolean;
  onNameChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenCreate: () => void;
  onCloseModal: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function FactionForm({
  isModalOpen,
  setIsModalOpen,
  isEditMode,
  editingFaction,
  factionName,
  factionCategory,
  factionLogo,
  factionDescription,
  isSubmitting,
  onNameChange,
  onCategoryChange,
  onDescriptionChange,
  onLogoUpload,
  onOpenCreate,
  onCloseModal,
  onSubmit,
}: FactionFormProps) {
  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
      <DialogTrigger asChild>
        <Button
          className="bg-red-600 hover:bg-red-700 text-white"
          onClick={onOpenCreate}
        >
          <Plus className="w-4 h-4 mr-2" />
          Tambah
        </Button>
      </DialogTrigger>
      <DialogContent
        className="bg-slate-900 border-slate-700 text-white"
        onPointerDownOutside={onCloseModal}
      >
        <DialogHeader>
          <DialogTitle className="text-xl">
            {isEditMode ? "Edit Fraksi" : "Tambah Fraksi Baru"}
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            {isEditMode
              ? "Ubah detail fraksi yang sudah ada."
              : "Isi form berikut untuk menambahkan fraksi baru."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="logo">Logo Fraksi</Label>
            <div className="flex items-center gap-4">
              {factionLogo && (
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-red-600">
                  <img
                    src={factionLogo}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1">
                <Input
                  id="logo"
                  type="file"
                  accept="image/*"
                  onChange={onLogoUpload}
                  className="bg-slate-800 border-slate-700 text-white file:bg-red-600 file:text-white file:border-0"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Nama Fraksi</Label>
            <Input
              id="name"
              value={factionName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                onNameChange(e.target.value)
              }
              placeholder="Masukkan nama fraksi"
              className="bg-slate-800 border-slate-700 text-white"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Kategori Fraksi</Label>
            <Select
              value={factionCategory}
              onValueChange={onCategoryChange}
              required
            >
              <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                <SelectValue placeholder="Pilih kategori fraksi *" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {factionCategories.map((cat) => (
                  <SelectItem
                    key={cat.value}
                    value={cat.value}
                    className="text-white focus:bg-slate-700"
                  >
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Deskripsi Fraksi{" "}
              <span className="text-gray-500 text-sm">(Opsional)</span>
            </Label>
            <Textarea
              id="description"
              value={factionDescription}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                onDescriptionChange(e.target.value)
              }
              placeholder="Masukkan deskripsi fraksi (opsional)"
              className="bg-slate-800 border-slate-700 text-white min-h-20"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCloseModal}
              disabled={isSubmitting}
              className="border-slate-600 text-gray-300 hover:bg-slate-800"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
            >
              {isSubmitting
                ? "Menyimpan..."
                : isEditMode
                  ? "Update"
                  : "Simpan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
