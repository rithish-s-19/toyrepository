import { useState, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toySchema from "../lib/toySchema";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

const defaultToyValues = {
  name: "",
  emoji: "🧸",
  price: 499,
  category: "General",
  stock: 25,
  description: ""
};

function Products({
  toys,
  user,
  isLoading,
  loadError,
  onAddToy,
  onUpdateToy,
  onDeleteToy
}) {
  const [editingToy, setEditingToy] = useState(null);
  const [mutationError, setMutationError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const visibleToys = useMemo(() => {
    if (user?.role === "producer") {
      return toys.filter(
        (t) => !t.producer || t.producer === user.id || t.producer === user._id
      );
    }
    return toys;
  }, [toys, user]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(toySchema),
    defaultValues: defaultToyValues
  });

  function handleEditClick(toy) {
    setEditingToy(toy);
    reset({
      name: toy.name || "",
      emoji: toy.emoji || "🧸",
      price: toy.price ?? 499,
      category: toy.category || "General",
      stock: toy.stock ?? 25,
      description: toy.description || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    setEditingToy(null);
    reset(defaultToyValues);
  }

  async function submitToy(values) {
    setMutationError("");
    setIsSaving(true);
    try {
      if (editingToy) {
        await onUpdateToy(editingToy.id, values);
        setEditingToy(null);
      } else {
        await onAddToy(values);
      }
      reset(defaultToyValues);
    } catch (error) {
      setMutationError(
        error.response?.data?.message ||
          error.friendlyMessage ||
          "Unable to save this toy. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(toy) {
    if (!window.confirm(`Delete "${toy.name}" from the catalog?`)) {
      return;
    }
    setMutationError("");
    try {
      await onDeleteToy(toy.id);
    } catch (error) {
      setMutationError(
        error.response?.data?.message ||
          error.friendlyMessage ||
          "Unable to delete this toy. Please try again."
      );
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="dashboard-content">
          <div className="page-heading">
            <h1>{user?.role === "producer" ? "Producer Studio — My Toys" : "Manage All Toys"}</h1>
            <p>
              {user?.role === "producer"
                ? "Add new toys or update your listings for customers to purchase."
                : "Oversee all toys listed by producers across ToyJoy."}
            </p>
          </div>

          <section className="dashboard-card">
            <div className="card-heading">
              <h3>{editingToy ? "✏️ Edit Toy" : "➕ List a New Toy"}</h3>
              {editingToy && (
                <span className="editing-badge">Editing Mode</span>
              )}
            </div>

            {mutationError && (
              <p className="product-form-error" role="alert">
                {mutationError}
              </p>
            )}

            <form
              className="product-form"
              onSubmit={handleSubmit(submitToy)}
              noValidate
            >
              <div className="product-form-field">
                <label htmlFor="toy-name">Toy name</label>
                <input
                  id="toy-name"
                  {...register("name")}
                  aria-invalid={Boolean(errors.name)}
                  placeholder="e.g. Wooden Train"
                />
                {errors.name && (
                  <p className="product-form-error">{errors.name.message}</p>
                )}
              </div>

              <div className="product-form-field">
                <label htmlFor="toy-emoji">Toy emoji</label>
                <input
                  id="toy-emoji"
                  {...register("emoji")}
                  aria-invalid={Boolean(errors.emoji)}
                  placeholder="🧸"
                />
                {errors.emoji && (
                  <p className="product-form-error">{errors.emoji.message}</p>
                )}
              </div>

              <div className="product-form-field">
                <label htmlFor="toy-price">Price (₹)</label>
                <input
                  id="toy-price"
                  type="number"
                  min="0"
                  {...register("price")}
                  aria-invalid={Boolean(errors.price)}
                  placeholder="499"
                />
                {errors.price && (
                  <p className="product-form-error">{errors.price.message}</p>
                )}
              </div>

              <div className="product-form-field">
                <label htmlFor="toy-category">Category</label>
                <select id="toy-category" {...register("category")} className="product-select">
                  <option value="General">General</option>
                  <option value="Plush">Plush</option>
                  <option value="Vehicles">Vehicles</option>
                  <option value="Educational">Educational</option>
                  <option value="Action Figures">Action Figures</option>
                  <option value="Board Games">Board Games</option>
                </select>
                {errors.category && (
                  <p className="product-form-error">{errors.category.message}</p>
                )}
              </div>

              <div className="product-form-field">
                <label htmlFor="toy-stock">Stock</label>
                <input
                  id="toy-stock"
                  type="number"
                  min="0"
                  {...register("stock")}
                  aria-invalid={Boolean(errors.stock)}
                  placeholder="25"
                />
                {errors.stock && (
                  <p className="product-form-error">{errors.stock.message}</p>
                )}
              </div>

              <div className="product-form-field">
                <label htmlFor="toy-description">Description</label>
                <input
                  id="toy-description"
                  {...register("description")}
                  placeholder="Short description for customers..."
                />
                {errors.description && (
                  <p className="product-form-error">{errors.description.message}</p>
                )}
              </div>

              <div className="form-buttons-group">
                <button
                  className="product-submit-button"
                  type="submit"
                  disabled={isSaving}
                >
                  {isSaving
                    ? "Saving..."
                    : editingToy
                      ? "Update toy"
                      : "List toy"}
                </button>
                {editingToy && (
                  <button
                    type="button"
                    className="product-cancel-button"
                    onClick={handleCancelEdit}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="dashboard-card">
            <div className="card-heading">
              <h3>{user?.role === "producer" ? "My Listed Toys" : "All Listed Toys"}</h3>
              <span>{visibleToys.length} toys</span>
            </div>
            {loadError && (
              <p className="product-form-error" role="alert">
                Unable to load the MongoDB catalog: {loadError}
              </p>
            )}
            {isLoading ? (
              <p>Loading toys...</p>
            ) : visibleToys.length === 0 && !loadError ? (
              <p>No toys listed yet. Add one above to get started.</p>
            ) : (
              visibleToys.map((toy) => (
                <div
                  className={`toy-item ${
                    editingToy?.id === toy.id ? "toy-item-editing" : ""
                  }`}
                  key={toy.id}
                >
                  <div className="toy-image">{toy.emoji}</div>
                  <div className="toy-info">
                    <h4>{toy.name}</h4>
                    <p>
                      ₹{toy.price ?? 499} &bull; {toy.category || "General"} &bull;{" "}
                      {toy.stock ?? 25} in stock &bull; {toy.sold}
                      {toy.producerName ? ` • By ${toy.producerName}` : ""}
                    </p>
                  </div>
                  <div className="toy-actions">
                    <button
                      type="button"
                      className="toy-edit-btn"
                      onClick={() => handleEditClick(toy)}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      type="button"
                      className="toy-delete-btn"
                      onClick={() => handleDelete(toy)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
        <Footer />
      </main>
    </div>
  );
}

export default Products;
