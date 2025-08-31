import React, { useState, useEffect } from "react";
import Select from "react-select";
import { fetchCategories, fetchSubCategories } from "../utils/api";
import {
  processProductImage,
  validateImageFile,
  getImageValidationError
} from "../utils/imageProcessor";
import { toast } from "react-toastify";

export default function EditProductModal({ product, isOpen, onClose, onSave, loading }) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    first_price: "",
    discount1_price: "",
    second_price: "",
    discount2_price: "",
    ispopular: false
  });

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);

  // Image processing state
  const [imageProcessing, setImageProcessing] = useState(false);
  const [imageError, setImageError] = useState(null);
  const [processedImages, setProcessedImages] = useState({
    thumbnail: null,
    detail: null
  });
  const [newImageSelected, setNewImageSelected] = useState(false);

  // Load categories on component mount
  useEffect(() => {
    loadCategories();
  }, []);

  // Load subcategories when category changes
  useEffect(() => {
    if (selectedCategory) {
      loadSubCategories(selectedCategory.value);
    }
  }, [selectedCategory]);

  // Populate form when product changes
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        description: product.description || "",
        first_price: product.first_price || "",
        discount1_price: product.discount1_price || "",
        second_price: product.second_price || "",
        discount2_price: product.discount2_price || "",
        ispopular: product.ispopular || false
      });

      // Reset image state
      setImageProcessing(false);
      setImageError(null);
      setProcessedImages({ thumbnail: null, detail: null });
      setNewImageSelected(false);

      // Load categories first, then set selections
      loadCategories().then((loadedCategories) => {
        if (product.category_id && loadedCategories) {
          const categoryOption = loadedCategories.find(cat => cat.value === product.category_id);
          setSelectedCategory(categoryOption || null);

          // Load subcategories for this category
          if (categoryOption) {
            loadSubCategories(product.category_id).then((loadedSubCategories) => {
              if (product.sub_category_id && loadedSubCategories) {
                const subCategoryOption = loadedSubCategories.find(sub => sub.value === product.sub_category_id);
                setSelectedSubCategory(subCategoryOption || null);
              }
            });
          }
        }
      });
    }
  }, [product]);

  const loadCategories = async () => {
    try {
      const { data } = await fetchCategories();
      const options = data.items.map(cat => ({
        value: cat.id,
        label: cat.category_name
      }));
      setCategories(options);
      return options;
    } catch (error) {
      console.error("Failed to load categories", error);
    }
  };

  const loadSubCategories = async (categoryId) => {
    try {
      const { data } = await fetchSubCategories({ category_id: categoryId });
      const options = data.items.map(sub => ({
        value: sub.id,
        label: sub.name
      }));
      setSubCategories(options);
      return options;
    } catch (error) {
      console.error("Failed to load sub-categories", error);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Clear previous errors and processing state
    setImageError(null);
    setImageProcessing(true);
    setProcessedImages({ thumbnail: null, detail: null });
    setNewImageSelected(true);

    try {
      // Validate file type and size
      const validationError = getImageValidationError(file);
      if (validationError) {
        setImageError(validationError);
        setImageProcessing(false);
        setNewImageSelected(false);
        return;
      }

      // Process the image
      const result = await processProductImage(file);

      if (!result.isValid) {
        setImageError(result.error);
        setImageProcessing(false);
        setNewImageSelected(false);
        return;
      }

      // Store processed images
      setProcessedImages({
        thumbnail: result.thumbnail,
        detail: result.detail
      });

    } catch (error) {
      console.error("Image processing error:", error);
      setImageError("Failed to process image. Please try again.");
      setNewImageSelected(false);
    } finally {
      setImageProcessing(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Frontend validation
    if (!formData.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!selectedCategory) {
      toast.error("Category is required");
      return;
    }
    if (!selectedSubCategory) {
      toast.error("Sub-Category is required");
      return;
    }
    if (!formData.first_price.trim()) {
      toast.error("First price is required");
      return;
    }
    if (!formData.second_price.trim()) {
      toast.error("Second price is required");
      return;
    }

    // Prepare data for saving
    const saveData = {
      ...formData,
      category_id: selectedCategory?.value,
      sub_category_id: selectedSubCategory?.value
    };

    // Include new images if selected
    if (newImageSelected && processedImages.thumbnail && processedImages.detail) {
      saveData.thumbnail_image = processedImages.thumbnail;
      saveData.detail_image = processedImages.detail;
    }

    onSave(saveData);
  };

  if (!isOpen) return null;

  return (
    <div className={`modal fade ${isOpen ? 'show' : ''}`} style={{ display: isOpen ? 'block' : 'none' }} tabIndex="-1">
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Edit Product</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {/* Product Name */}
              <div className="mb-3">
                <label className="form-label">Product Name *</label>
                <input
                  type="text"
                  className="form-control"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter product name"
                  required
                />
              </div>

              {/* Description */}
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Enter product description"
                ></textarea>
              </div>

              {/* Category and Sub-Category */}
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Category *</label>
                    <Select
                      value={selectedCategory}
                      onChange={setSelectedCategory}
                      options={categories}
                      placeholder="Select category"
                      isClearable
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Sub-Category *</label>
                    <Select
                      value={selectedSubCategory}
                      onChange={setSelectedSubCategory}
                      options={subCategories}
                      placeholder="Select sub-category"
                      isClearable
                      isDisabled={!selectedCategory}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Prices */}
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">First Price *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="first_price"
                      value={formData.first_price}
                      onChange={handleInputChange}
                      placeholder="Enter first price"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Discount 1 Price</label>
                    <input
                      type="text"
                      className="form-control"
                      name="discount1_price"
                      value={formData.discount1_price}
                      onChange={handleInputChange}
                      placeholder="Enter discount 1 price"
                    />
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Second Price *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="second_price"
                      value={formData.second_price}
                      onChange={handleInputChange}
                      placeholder="Enter second price"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Discount 2 Price</label>
                    <input
                      type="text"
                      className="form-control"
                      name="discount2_price"
                      value={formData.discount2_price}
                      onChange={handleInputChange}
                      placeholder="Enter discount 2 price"
                    />
                  </div>
                </div>
              </div>

              {/* Is Popular Switch */}
              <div className="mb-3">
                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="ispopular"
                    checked={formData.ispopular}
                    onChange={(e) => setFormData({ ...formData, ispopular: e.target.checked })}
                  />
                  <label className="form-check-label" htmlFor="ispopular">
                    Mark as Popular Product
                  </label>
                </div>
                <small className="text-muted">
                  Popular products will be highlighted in the storefront
                </small>
              </div>

              {/* Current Image Display */}
              {product?.thumb_image_path && !newImageSelected && (
                <div className="mb-3">
                  <label className="form-label">Current Image</label>
                  <div>
                    <img
                      src={`${process.env.REACT_APP_API_URL || "http://localhost:4000"}${product.thumb_image_path}`}
                      alt="Current product"
                      style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                      className="rounded border"
                    />
                    <div className="mt-2">
                      <small className="text-muted">
                        Current image will be kept if you don't select a new one
                      </small>
                    </div>
                  </div>
                </div>
              )}

              {/* Image Upload */}
              <div className="mb-3">
                <label className="form-label">
                  {product?.thumb_image_path ? 'Change Image (Optional)' : 'Product Image'}
                </label>
                <input
                  type="file"
                  className="form-control"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={imageProcessing}
                />
                {imageProcessing && (
                  <div className="mt-2">
                    <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                    Processing image...
                  </div>
                )}
                {imageError && (
                  <div className="mt-2 text-danger small">
                    {imageError}
                  </div>
                )}
                {newImageSelected && processedImages.thumbnail && !imageProcessing && (
                  <div className="mt-2">
                    <small className="text-success">✓ New image processed successfully!</small>
                    <br />
                    <img
                      src={URL.createObjectURL(processedImages.thumbnail)}
                      alt="New product"
                      style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                      className="rounded border mt-1"
                    />
                    <div className="mt-1">
                      <small className="text-muted">
                        This will replace the current image
                      </small>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-outline-dark"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Updating...
                  </>
                ) : (
                  'Update Product'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
