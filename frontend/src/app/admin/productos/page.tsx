"use client";

import { useEffect, useState, useRef } from "react";
import { Plus, Pencil, Trash2, Package, Search, Download, Upload, Filter, CheckCircle, AlertTriangle, ImageIcon, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { Product, Category, ProductVariant } from "@/lib/types";
import { Button, Input, TextArea, Select, Modal, EmptyState } from "@/components/ui";
import { toastError, toastSuccess } from "@/lib/toast";
import { confirmDialog } from "@/lib/confirm";
import { formatPrice } from "@/lib/format";

interface ProductForm {
  id?: number;
  name: string;
  sku: string;
  description: string;
  price: string;
  wholesale_price: string;
  offer_price: string;
  offer_active: boolean;
  cost: string;
  category_id: string;
  brand: string;
  gender: string;
  image_url: string;
  is_featured: boolean;
  is_new: boolean;
  is_active: boolean;
}

const emptyForm: ProductForm = {
  name: "", sku: "", description: "", price: "", wholesale_price: "", offer_price: "",
  offer_active: false, cost: "", category_id: "", brand: "", gender: "mujer",
  image_url: "", is_featured: false, is_new: false, is_active: true,
};

interface BulkResult {
  created_products: number;
  created_variants: number;
  errors: { row: number; error?: string; warning?: string; sheet?: string }[];
  total_errors: number;
  total_warnings: number;
}

// Paleta de colores comunes para ropa (evita escribir mal el nombre).
const COLOR_PALETTE: { name: string; hex: string }[] = [
  { name: "Negro", hex: "#1c1917" },
  { name: "Blanco", hex: "#ffffff" },
  { name: "Gris", hex: "#9ca3af" },
  { name: "Rojo", hex: "#dc2626" },
  { name: "Vino", hex: "#722f37" },
  { name: "Rosado", hex: "#f9a8d4" },
  { name: "Morado", hex: "#8b5cf6" },
  { name: "Azul", hex: "#2563eb" },
  { name: "Azul marino", hex: "#1e3a8a" },
  { name: "Celeste", hex: "#7dd3fc" },
  { name: "Verde", hex: "#16a34a" },
  { name: "Amarillo", hex: "#eab308" },
  { name: "Naranja", hex: "#f97316" },
  { name: "Marrón", hex: "#78350f" },
  { name: "Beige", hex: "#e7d8c9" },
  { name: "Camel", hex: "#c19a6b" },
  { name: "Dorado", hex: "#d4af37" },
  { name: "Plateado", hex: "#c0c0c0" },
];

function ColorSwatchPicker({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const [customOpen, setCustomOpen] = useState(false);
  const [customValue, setCustomValue] = useState("");
  const isCustom = value && !COLOR_PALETTE.some((c) => c.name === value);
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {COLOR_PALETTE.map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => onChange(c.name)}
            title={c.name}
            className={`w-8 h-8 rounded-lg border-2 transition-all ${value === c.name ? "border-brand-600 ring-2 ring-brand-300" : "border-gray-200 hover:border-gray-300"}`}
            style={{ backgroundColor: c.hex }}
          />
        ))}
        <button
          type="button"
          onClick={() => setCustomOpen(!customOpen)}
          title="Color personalizado"
          className={`w-8 h-8 rounded-lg border-2 border-dashed flex items-center justify-center text-gray-400 hover:text-gray-600 ${isCustom ? "border-brand-600 text-brand-600" : "border-gray-300"}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      {customOpen && (
        <input
          type="text"
          value={customValue}
          onChange={(e) => setCustomValue(e.target.value)}
          onBlur={() => { if (customValue.trim()) onChange(customValue.trim()); setCustomOpen(false); }}
          onKeyDown={(e) => { if (e.key === "Enter") { if (customValue.trim()) onChange(customValue.trim()); setCustomOpen(false); } }}
          placeholder="Color personalizado…"
          className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      )}
      {isCustom && !customOpen && (
        <p className="mt-1 text-xs text-brand-600">Color seleccionado: {value}</p>
      )}
    </div>
  );
}

export default function AdminProductosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [variantProduct, setVariantProduct] = useState<Product | null>(null);
  // Formulario para añadir un nuevo color con foto y tallas
  const [newColorName, setNewColorName] = useState("");
  const [newColorImage, setNewColorImage] = useState("");
  const [newColorSizes, setNewColorSizes] = useState("");
  const [newColorStock, setNewColorStock] = useState("0");
  const [newColorMinStock, setNewColorMinStock] = useState("2");
  const [uploadingColorImage, setUploadingColorImage] = useState(false);
  const newColorImageInputRef = useRef<HTMLInputElement>(null);
  // Edición inline de stock por variante
  const [editingStock, setEditingStock] = useState<Record<number, string>>({});
  const [savingStockId, setSavingStockId] = useState<number | null>(null);
  const [addingColor, setAddingColor] = useState(false);
  // Edición de una variante (talla) existente
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);
  const [editingVariantForm, setEditingVariantForm] = useState({ size: "", color: "", sku: "", price_override: "", min_stock: "", is_active: true });
  const [savingVariantEdit, setSavingVariantEdit] = useState(false);
  // Renombrar color
  const [renamingColor, setRenamingColor] = useState<string | null>(null);
  const [renameColorValue, setRenameColorValue] = useState("");
  const [savingRename, setSavingRename] = useState(false);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [uploadingProductImage, setUploadingProductImage] = useState(false);
  const productImageInputRef = useRef<HTMLInputElement>(null);
  const [bulkResult, setBulkResult] = useState<BulkResult | null>(null);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (categoryFilter) params.set("category_id", categoryFilter);
    if (statusFilter === "active") params.set("is_active", "true");
    if (statusFilter === "inactive") params.set("is_active", "false");
    const q = params.toString() ? `?${params.toString()}` : "";
    try {
      const data = await api.get<{ total: number; items: Product[] }>(`/admin/products${q}`);
      setProducts(data.items);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [search, categoryFilter, statusFilter]);
  useEffect(() => { api.get<Category[]>("/admin/categories").then(setCategories).catch(() => {}); }, []);

  function openCreate() {
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(p: Product) {
    setForm({
      id: p.id, name: p.name, sku: p.sku || "", description: p.description || "",
      price: String(p.price ?? ""), wholesale_price: p.wholesale_price != null ? String(p.wholesale_price) : "",
      offer_price: p.offer_price != null ? String(p.offer_price) : "", offer_active: !!p.offer_active,
      cost: p.cost != null ? String(p.cost) : "", category_id: p.category_id ? String(p.category_id) : "",
      brand: p.brand || "", gender: p.gender || "mujer", image_url: p.image_url || "",
      is_featured: !!p.is_featured, is_new: !!p.is_new, is_active: p.is_active !== false,
    });
    setModalOpen(true);
  }

  // Abre el modal de variantes cargando el producto completo (con variantes).
  async function openVariants(p: Product) {
    try {
      const full = await api.get<Product>(`/admin/products/${p.id}`);
      setVariantProduct(full);
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al cargar variantes");
    }
  }

  async function handleSubmit() {
    setSaving(true);
    const payload: any = {
      name: form.name,
      sku: form.sku || undefined,
      description: form.description || undefined,
      price: Number(form.price || 0),
      wholesale_price: form.wholesale_price ? Number(form.wholesale_price) : undefined,
      offer_price: form.offer_price ? Number(form.offer_price) : undefined,
      offer_active: form.offer_active,
      cost: form.cost ? Number(form.cost) : undefined,
      category_id: form.category_id ? Number(form.category_id) : undefined,
      brand: form.brand || undefined,
      gender: form.gender,
      image_url: form.image_url || undefined,
      is_featured: form.is_featured,
      is_new: form.is_new,
      is_active: form.is_active,
    };
    try {
      if (form.id) await api.put(`/admin/products/${form.id}`, payload);
      else await api.post("/admin/products", payload);
      setModalOpen(false);
      await load();
      toastSuccess(form.id ? "Producto actualizado." : "Producto creado.");
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al guardar");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(p: Product) {
    if (!(await confirmDialog({ message: `¿Eliminar "${p.name}"?`, danger: true }))) return;
    try {
      await api.delete(`/admin/products/${p.id}`);
      await load();
      toastSuccess("Producto eliminado.");
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error");
    }
  }

  async function deleteVariant(p: Product, v: ProductVariant) {
    if (!(await confirmDialog({ message: `¿Eliminar la variante ${v.size} ${v.color}?`, danger: true }))) return;
    try {
      await api.delete(`/admin/products/variants/${v.id}`);
      const updated = await api.get<Product>(`/admin/products/${p.id}`);
      setVariantProduct(updated);
      await load();
      toastSuccess("Variante eliminada.");
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error");
    }
  }

  // ─── Nuevo: variantes agrupadas por color ────────────────────────

  function colorGroups(): { color: string; image_url: string | null; variants: ProductVariant[] }[] {
    if (!variantProduct?.variants) return [];
    const map = new Map<string, ProductVariant[]>();
    for (const v of variantProduct.variants) {
      const color = v.color || "Sin color";
      if (!map.has(color)) map.set(color, []);
      map.get(color)!.push(v);
    }
    return Array.from(map.entries()).map(([color, variants]) => {
      const withImg = variants.find((v) => v.image_url);
      return { color, image_url: withImg?.image_url || null, variants };
    });
  }

  async function uploadColorImage(file: File) {
    setUploadingColorImage(true);
    try {
      const res = await api.upload<{ url: string }>("/admin/upload", file);
      setNewColorImage(res.url);
      toastSuccess("Imagen subida.");
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al subir imagen");
    } finally {
      setUploadingColorImage(false);
    }
  }

  async function addColor() {
    if (!variantProduct) return;
    const name = newColorName.trim();
    if (!name) { toastError("Escribe el nombre del color."); return; }
    const sizes = newColorSizes.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
    if (sizes.length === 0) { toastError("Escribe al menos una talla (ej: S, M, L)."); return; }
    setAddingColor(true);
    try {
      const stock = Number(newColorStock || 0);
      const minStock = Number(newColorMinStock || 0);
      for (const size of sizes) {
        await api.post(`/admin/products/${variantProduct.id}/variants`, {
          size,
          color: name,
          image_url: newColorImage || undefined,
          stock,
          min_stock: minStock,
        });
      }
      setNewColorName("");
      setNewColorImage("");
      setNewColorSizes("");
      setNewColorStock("0");
      setNewColorMinStock("2");
      const updated = await api.get<Product>(`/admin/products/${variantProduct.id}`);
      setVariantProduct(updated);
      await load();
      toastSuccess(`Color "${name}" agregado con ${sizes.length} talla(s).`);
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al agregar color");
    } finally {
      setAddingColor(false);
    }
  }

  async function updateColorPhoto(color: string, file: File) {
    if (!variantProduct) return;
    try {
      const res = await api.upload<{ url: string }>("/admin/upload", file);
      await api.put(`/admin/products/${variantProduct.id}/variants/color-photo`, { color, image_url: res.url });
      const updated = await api.get<Product>(`/admin/products/${variantProduct.id}`);
      setVariantProduct(updated);
      toastSuccess("Foto del color actualizada.");
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al actualizar foto");
    }
  }

  async function saveStock(v: ProductVariant) {
    const val = editingStock[v.id];
    if (val === undefined) return;
    const stock = Number(val);
    if (Number.isNaN(stock) || stock < 0) { toastError("Stock inválido."); return; }
    setSavingStockId(v.id);
    try {
      await api.put(`/admin/products/variants/${v.id}`, { stock });
      const updated = await api.get<Product>(`/admin/products/${variantProduct!.id}`);
      setVariantProduct(updated);
      const next = { ...editingStock };
      delete next[v.id];
      setEditingStock(next);
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al guardar stock");
    } finally {
      setSavingStockId(null);
    }
  }

  async function deleteColor(color: string) {
    if (!variantProduct) return;
    const group = colorGroups().find((g) => g.color === color);
    const count = group?.variants.length || 0;
    if (!(await confirmDialog({ message: `¿Eliminar el color "${color}" y sus ${count} talla(s)?`, danger: true }))) return;
    try {
      for (const v of group?.variants || []) {
        await api.delete(`/admin/products/variants/${v.id}`);
      }
      const updated = await api.get<Product>(`/admin/products/${variantProduct.id}`);
      setVariantProduct(updated);
      await load();
      toastSuccess("Color eliminado.");
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al eliminar color");
    }
  }

  function openVariantEdit(v: ProductVariant) {
    setEditingVariant(v);
    setEditingVariantForm({
      size: v.size || "",
      color: v.color || "",
      sku: v.sku || "",
      price_override: v.price_override != null ? String(v.price_override) : "",
      min_stock: String(v.min_stock ?? 0),
      is_active: v.is_active !== false,
    });
  }

  async function saveVariantEdit() {
    if (!editingVariant || !variantProduct) return;
    setSavingVariantEdit(true);
    try {
      await api.put(`/admin/products/variants/${editingVariant.id}`, {
        size: editingVariantForm.size || "Único",
        color: editingVariantForm.color || undefined,
        sku: editingVariantForm.sku || undefined,
        price_override: editingVariantForm.price_override ? Number(editingVariantForm.price_override) : undefined,
        min_stock: Number(editingVariantForm.min_stock || 0),
        is_active: editingVariantForm.is_active,
      });
      setEditingVariant(null);
      const updated = await api.get<Product>(`/admin/products/${variantProduct.id}`);
      setVariantProduct(updated);
      await load();
      toastSuccess("Variante actualizada.");
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al guardar variante");
    } finally {
      setSavingVariantEdit(false);
    }
  }

  function openRenameColor(color: string) {
    setRenamingColor(color);
    setRenameColorValue(color);
  }

  async function saveRenameColor() {
    if (!variantProduct || !renamingColor) return;
    const newName = renameColorValue.trim();
    if (!newName) { toastError("El nombre del color no puede estar vacío."); return; }
    if (newName === renamingColor) { setRenamingColor(null); return; }
    setSavingRename(true);
    try {
      for (const v of (variantProduct.variants || []).filter((v) => (v.color || "Sin color") === renamingColor)) {
        await api.put(`/admin/products/variants/${v.id}`, { color: newName });
      }
      setRenamingColor(null);
      const updated = await api.get<Product>(`/admin/products/${variantProduct.id}`);
      setVariantProduct(updated);
      await load();
      toastSuccess(`Color renombrado a "${newName}".`);
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al renombrar color");
    } finally {
      setSavingRename(false);
    }
  }

  async function downloadTemplate() {
    try {
      await api.download("/admin/products/import/template", "plantilla_productos_oly.xlsx");
      toastSuccess("Plantilla descargada.");
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al descargar plantilla");
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBulkUploading(true);
    setBulkResult(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/admin/products/import/bulk`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Error al procesar" }));
        throw new Error(err.detail || `Error ${res.status}`);
      }
      const result: BulkResult = await res.json();
      setBulkResult(result);
      setBulkModalOpen(true);
      await load();
      if (result.total_errors === 0) {
        toastSuccess(`${result.created_products} productos y ${result.created_variants} variantes creados.`);
      } else {
        toastError(`${result.total_errors} errores, ${result.created_products} productos creados.`);
      }
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Error al subir archivo");
    } finally {
      setBulkUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function uploadProductImage(file: File) {
    setUploadingProductImage(true);
    try {
      const res = await api.upload<{ url: string }>("/admin/upload", file);
      setForm((prev) => ({ ...prev, image_url: res.url }));
      toastSuccess("Imagen subida.");
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Error al subir imagen");
    } finally {
      setUploadingProductImage(false);
    }
  }

  const filteredProducts = products.filter((p) =>
    !lowStockOnly || (p.variants || []).some((v) => v.min_stock > 0 && v.stock <= v.min_stock)
  );

  // Stats
  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.is_active !== false).length;
  const lowStockCount = products.filter((p) => (p.variants || []).some((v) => v.min_stock > 0 && v.stock <= v.min_stock)).length;
  const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Productos</h1>
          <p className="text-sm text-gray-500 mt-1">Gestioná el catálogo y sus variantes (talla/color).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar…" className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[{ value: "", label: "Todas las categorías" }, ...categories.map((c) => ({ value: String(c.id), label: c.name }))]}
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            options={[
              { value: "all", label: "Todos" },
              { value: "active", label: "Activos" },
              { value: "inactive", label: "Inactivos" },
            ]}
          />
          <label className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 cursor-pointer">
            <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
            Bajo stock
          </label>
          <Button variant="secondary" onClick={downloadTemplate}>
            <Download className="w-4 h-4" /> Plantilla
          </Button>
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={bulkUploading}>
            <Upload className="w-4 h-4" /> {bulkUploading ? "Subiendo..." : "Subir Excel"}
          </Button>
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleFileUpload} />
          <Button onClick={openCreate}><Plus className="w-4 h-4" /> Nuevo producto</Button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-gray-500">Total productos</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{totalProducts}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-gray-500">Activos</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">{activeProducts}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-gray-500">Bajo stock</p>
          <p className="text-xl font-bold text-amber-600 mt-1">{lowStockCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-gray-500">Unidades en stock</p>
          <p className="text-xl font-bold text-brand-700 mt-1">{totalStock}</p>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-40 bg-gray-200 rounded-2xl animate-pulse" />)}</div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState message={lowStockOnly ? "No hay productos con stock bajo." : "No hay productos. Crea el primero o sube un Excel."} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-start gap-3">
                <div className="w-16 h-20 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                  {p.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-brand-200"><Package className="w-6 h-6" /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{p.name}</p>
                  <p className="text-sm text-gray-500">{p.sku || "—"} · {p.category?.name || "Sin categoría"}</p>
                  <p className="text-sm font-medium text-gray-900">{formatPrice(Number(p.display_price))}</p>
                  <p className="text-xs text-gray-400">{p.stock} en stock · {p.variant_count ?? p.variants?.length ?? 0} variantes</p>
                  {p.cost != null && <p className="text-xs text-gray-400">Costo: {formatPrice(Number(p.cost))}</p>}
                </div>
                {!p.is_active && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Inactivo</span>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex gap-1">
                  <button onClick={() => openVariants(p)} className="px-2.5 py-1.5 text-xs font-medium text-brand-700 bg-brand-50 rounded-lg hover:bg-brand-100">Variantes</button>
                  <button onClick={() => openEdit(p)} className="p-2 text-gray-500 hover:text-brand-600"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(p)} className="p-2 text-gray-500 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal producto */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? "Editar producto" : "Nuevo producto"} size="2xl">
        <div className="grid sm:grid-cols-2 gap-3">
          <Input label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
        </div>
        <div className="mt-3">
          <TextArea label="Descripción" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
        </div>
        <div className="mt-3 grid sm:grid-cols-3 gap-3">
          <Input label="Precio (USD)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <Input label="Precio mayor" type="number" value={form.wholesale_price} onChange={(e) => setForm({ ...form, wholesale_price: e.target.value })} />
          <Input label="Costo" type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
        </div>
        <div className="mt-3 grid sm:grid-cols-2 gap-3">
          <div>
            <Input label="Precio oferta" type="number" value={form.offer_price} onChange={(e) => setForm({ ...form, offer_price: e.target.value })} />
            <label className="mt-2 flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" checked={form.offer_active} onChange={(e) => setForm({ ...form, offer_active: e.target.checked })} /> Oferta activa
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Categoría" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
            <Select label="Género" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} options={[{ value: "mujer", label: "Mujer" }, { value: "hombre", label: "Hombre" }, { value: "unisex", label: "Unisex" }]} placeholder={null} />
          </div>
        </div>
        <div className="mt-3 grid sm:grid-cols-2 gap-3">
          <Input label="Marca" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          <div>
            <Input label="Imagen (URL)" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => productImageInputRef.current?.click()}
                disabled={uploadingProductImage}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-700 bg-brand-50 rounded-lg hover:bg-brand-100 disabled:opacity-50"
              >
                {uploadingProductImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
                {uploadingProductImage ? "Subiendo..." : "Subir imagen"}
              </button>
              <input ref={productImageInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadProductImage(f); if (productImageInputRef.current) productImageInputRef.current.value = ""; }} />
              {form.image_url && (
                <img src={form.image_url} alt="" className="w-10 h-10 rounded-lg object-cover border border-gray-200" />
              )}
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-600">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Destacado</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_new} onChange={(e) => setForm({ ...form, is_new: e.target.checked })} /> Nuevo</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Activo</label>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={saving}>{saving ? "Guardando…" : "Guardar"}</Button>
        </div>
      </Modal>

      {/* Modal variantes (agrupado por color) */}
      <Modal open={!!variantProduct} onClose={() => setVariantProduct(null)} title={`Variantes de ${variantProduct?.name || ""}`} size="2xl">
        <div className="space-y-4">
          {/* SKU del producto (compartido) */}
          <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
            <span className="text-gray-400">SKU del producto:</span>
            <span className="font-mono font-medium text-gray-800">{variantProduct?.sku || "—"}</span>
            <span className="text-xs text-gray-400 ml-auto">compartido por todos los colores</span>
          </div>

          {/* Añadir color */}
          <div className="border border-brand-200 bg-brand-50/50 rounded-xl p-4">
            <p className="text-sm font-semibold text-gray-800 mb-3">Añadir color</p>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Color</label>
              <ColorSwatchPicker value={newColorName} onChange={setNewColorName} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <Input label="Tallas (separadas por coma)" value={newColorSizes} onChange={(e) => setNewColorSizes(e.target.value)} placeholder="S, M, L" />
              <Input label="Stock inicial" type="number" value={newColorStock} onChange={(e) => setNewColorStock(e.target.value)} />
              <Input label="Stock mínimo" type="number" value={newColorMinStock} onChange={(e) => setNewColorMinStock(e.target.value)} />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => newColorImageInputRef.current?.click()}
                disabled={uploadingColorImage}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-700 bg-white border border-brand-200 rounded-lg hover:bg-brand-100 disabled:opacity-50"
              >
                {uploadingColorImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
                {uploadingColorImage ? "Subiendo..." : "Subir foto del color"}
              </button>
              <input ref={newColorImageInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadColorImage(f); if (newColorImageInputRef.current) newColorImageInputRef.current.value = ""; }} />
              {newColorImage && (
                <img src={newColorImage} alt="" className="w-9 h-9 rounded-lg object-cover border border-gray-200" />
              )}
              <Button onClick={addColor} disabled={addingColor} className="ml-auto">
                <Plus className="w-4 h-4" /> {addingColor ? "Agregando..." : "Añadir color"}
              </Button>
            </div>
          </div>

          {/* Lista de colores */}
          {colorGroups().length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No hay variantes. Añade un color con sus tallas.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {colorGroups().map((group) => (
                <div key={group.color} className="border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    {/* Foto del color */}
                    <div className="relative">
                      <label className="cursor-pointer block">
                        <div className="w-14 h-16 rounded-lg bg-gray-100 overflow-hidden border border-gray-200">
                          {group.image_url ? (
                            <img src={group.image_url} alt={group.color} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-gray-300"><ImageIcon className="w-6 h-6" /></div>
                          )}
                        </div>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) updateColorPhoto(group.color, f); }} />
                      </label>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900">{group.color}</p>
                      <p className="text-xs text-gray-400">{group.variants.length} talla(s)</p>
                    </div>
                    <button
                      onClick={() => openRenameColor(group.color)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-brand-600"
                      title="Renombrar color"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteColor(group.color)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600"
                      title="Eliminar color"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Tallas con stock */}
                  <div className="mt-3 space-y-1.5">
                    {group.variants.map((v) => (
                      <div key={v.id} className="flex items-center gap-2 text-sm">
                        <span className="w-8 h-7 flex items-center justify-center rounded-md bg-gray-100 text-xs font-semibold text-gray-700">
                          {v.size || "Único"}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            className={`w-16 px-2 py-1 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                              v.stock <= v.min_stock && v.min_stock > 0 ? "border-amber-300 bg-amber-50" : "border-gray-300"
                            }`}
                            value={editingStock[v.id] !== undefined ? editingStock[v.id] : String(v.stock)}
                            onChange={(e) => setEditingStock((prev) => ({ ...prev, [v.id]: e.target.value }))}
                            onBlur={() => { if (editingStock[v.id] !== undefined) saveStock(v); }}
                            onKeyDown={(e) => { if (e.key === "Enter") saveStock(v); }}
                            title="Stock"
                          />
                          <span className="text-xs text-gray-400">stock</span>
                          {savingStockId === v.id && <Loader2 className="w-3 h-3 animate-spin text-brand-500" />}
                        </div>
                        {v.price_override != null && (
                          <span className="text-xs text-gray-400 ml-auto">{formatPrice(Number(v.price_override))}</span>
                        )}
                        <button onClick={() => openVariantEdit(v)} className="ml-auto p-1 text-gray-300 hover:text-brand-600" title="Editar talla">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => deleteVariant(variantProduct!, v)} className="p-1 text-gray-300 hover:text-red-600" title="Eliminar talla">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Modal editar variante (talla) */}
      <Modal open={!!editingVariant} onClose={() => setEditingVariant(null)} title="Editar talla" size="lg">
        {editingVariant && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Talla" value={editingVariantForm.size} onChange={(e) => setEditingVariantForm({ ...editingVariantForm, size: e.target.value })} placeholder="S, M, L…" />
              <Input label="SKU" value={editingVariantForm.sku} onChange={(e) => setEditingVariantForm({ ...editingVariantForm, sku: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Color</label>
              <ColorSwatchPicker value={editingVariantForm.color} onChange={(name) => setEditingVariantForm({ ...editingVariantForm, color: name })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Precio override" type="number" value={editingVariantForm.price_override} onChange={(e) => setEditingVariantForm({ ...editingVariantForm, price_override: e.target.value })} />
              <Input label="Stock mínimo" type="number" value={editingVariantForm.min_stock} onChange={(e) => setEditingVariantForm({ ...editingVariantForm, min_stock: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" checked={editingVariantForm.is_active} onChange={(e) => setEditingVariantForm({ ...editingVariantForm, is_active: e.target.checked })} /> Activa
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setEditingVariant(null)}>Cancelar</Button>
              <Button onClick={saveVariantEdit} disabled={savingVariantEdit}>{savingVariantEdit ? "Guardando…" : "Guardar"}</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal renombrar color */}
      <Modal open={!!renamingColor} onClose={() => setRenamingColor(null)} title="Renombrar color" size="lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nuevo color</label>
            <ColorSwatchPicker value={renameColorValue} onChange={setRenameColorValue} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setRenamingColor(null)}>Cancelar</Button>
            <Button onClick={saveRenameColor} disabled={savingRename}>{savingRename ? "Guardando…" : "Renombrar"}</Button>
          </div>
        </div>
      </Modal>

      {/* Modal resultado bulk */}
      <Modal open={bulkModalOpen} onClose={() => setBulkModalOpen(false)} title="Resultado de carga masiva" size="lg">
        {bulkResult && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-emerald-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-emerald-600">{bulkResult.created_products}</p>
                <p className="text-xs text-emerald-700">Productos creados</p>
              </div>
              <div className="bg-brand-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-brand-700">{bulkResult.created_variants}</p>
                <p className="text-xs text-brand-700">Variantes creadas</p>
              </div>
            </div>
            {bulkResult.errors.length > 0 && (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                  Detalles ({bulkResult.total_errors} errores, {bulkResult.total_warnings} advertencias)
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {bulkResult.errors.map((err, i) => (
                    <div key={i} className={`px-3 py-2 text-xs border-t border-gray-100 flex items-start gap-2 ${err.error ? "text-red-600" : "text-amber-600"}`}>
                      {err.error ? <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" /> : <CheckCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />}
                      <span>
                        {err.sheet ? `[${err.sheet}] ` : ""}Fila {err.row}: {err.error || err.warning}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex justify-end">
              <Button onClick={() => setBulkModalOpen(false)}>Cerrar</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
