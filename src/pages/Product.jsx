import React, { useState, useEffect } from "react";
import Select from "react-select";
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import Sidebar from "../components/Sidebar";
import Pagination from "../components/Pagination";
import EditProductModal from "../components/EditProductModal";
import BootstrapConfirmationDialog from "../components/BootstrapConfirmationDialog";
import { fetchCategories, fetchSubCategories, fetchProducts, createProduct as createProductApi, api } from "../utils/api";
import {
  processProductImage,
  validateImageFile,
  getImageValidationError
} from "../utils/imageProcessor";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Product() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  // Filter states for list
  const [filterCategory, setFilterCategory] = useState(null);
  const [filterSubCategory, setFilterSubCategory] = useState(null);
  const [searchName, setSearchName] = useState("");
  const [showPopular, setShowPopular] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10); // Fixed for now
  const [total, setTotal] = useState(0);

  // Image processing state
  const [imageProcessing, setImageProcessing] = useState(false);
  const [imageError, setImageError] = useState(null);
  const [processedImages, setProcessedImages] = useState({
    thumbnail: null,
    detail: null
  });

  // Edit mode state - removed since we use separate modal now
  // const [isEditMode, setIsEditMode] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    first_price: "",
    discount1_price: "",
    second_price: "",
    discount2_price: "",
    image: null
  });

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      loadSubCategories(selectedCategory.value);
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (filterCategory) {
      loadFilterSubCategories(filterCategory.value);
    } else {
      setFilterSubCategory(null);
    }
  }, [filterCategory]);

  const loadFilterSubCategories = async (categoryId) => {
    try {
      const { data } = await fetchSubCategories({ category_id: categoryId });
      const options = data.items.map(sub => ({
        value: sub.id,
        label: sub.name
      }));
      setSubCategories(options);
    } catch (error) {
      console.error("Failed to load filter sub-categories", error);
    }
  };

  const handleFilterCategoryChange = (selected) => {
    setFilterCategory(selected);
    setFilterSubCategory(null);
    setCurrentPage(1);
    loadProducts(1, selected, null, searchName, showPopular);
  };

  const handleFilterSubCategoryChange = (selected) => {
    setFilterSubCategory(selected);
    setCurrentPage(1);
    loadProducts(1, filterCategory, selected, searchName, showPopular);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchName(val);
    setCurrentPage(1);
    loadProducts(1, filterCategory, filterSubCategory, val, showPopular);
  };

  const handlePopularChange = () => {
    const newPopular = !showPopular;
    setShowPopular(newPopular);
    setCurrentPage(1);
    loadProducts(1, filterCategory, filterSubCategory, searchName, newPopular);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    loadProducts(page, filterCategory, filterSubCategory, searchName, showPopular);
  };

  const loadCategories = async () => {
    try {
      const { data } = await fetchCategories();
      const options = data.items.map(cat => ({
        value: cat.id,
        label: cat.category_name
      }));
      setCategories(options);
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
    } catch (error) {
      console.error("Failed to load sub-categories", error);
    }
  };

  const loadProducts = async (page = currentPage, category = filterCategory, subCategory = filterSubCategory, name = searchName, popular = showPopular) => {
    try {
      const params = {};
      if (category) params.category_id = category.value;
      if (subCategory) params.sub_category_id = subCategory.value;
      if (name.trim()) params.name = name.trim();
      if (popular) params.is_popular = 'true';
      params.page = page;
      params.limit = pageSize;

      const { data } = await fetchProducts(params);
      setProducts(data.items || []);
      setTotal(data.total || 0);
      setCurrentPage(page);
    } catch (error) {
      console.error("Failed to load products", error);
      setProducts([]);
      setTotal(0);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Clear previous errors and processing state
    setImageError(null);
    setImageProcessing(true);
    setProcessedImages({ thumbnail: null, detail: null });

    try {
      // Validate file type and size
      const validationError = getImageValidationError(file);
      if (validationError) {
        setImageError(validationError);
        setImageProcessing(false);
        return;
      }

      // Process the image
      const result = await processProductImage(file);

      if (!result.isValid) {
        setImageError(result.error);
        setImageProcessing(false);
        return;
      }

      // Store processed images
      setProcessedImages({
        thumbnail: result.thumbnail,
        detail: result.detail
      });

      // Update form data with original file (for display purposes)
      setFormData({ ...formData, image: file });

    } catch (error) {
      console.error("Image processing error:", error);
      setImageError("Failed to process image. Please try again.");
    } finally {
      setImageProcessing(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend validation
    if (!formData.name.trim()) {
      toast.error("Mahsulot nomi kiritilishi shart");
      return;
    }
    if (!selectedCategory) {
      toast.error("Kategoriya kiritilishi shart");
      return;
    }
    if (!selectedSubCategory) {
      toast.error("Pastki kategoriya kiritilishi shart");
      return;
    }
    if (!formData.first_price.trim()) {
      toast.error("Birinchi narx kiritilishi shart");
      return;
    }
    if (!formData.second_price.trim()) {
      toast.error("Ikkinchi narx kiritilishi shart");
      return;
    }

    // Validate that images are processed
    if (!processedImages.thumbnail || !processedImages.detail) {
      toast.error("Iltimos, avval rasmni tanlang va qayta ishlang.");
      return;
    }

    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append("name", formData.name);
      submitData.append("description", formData.description);
      submitData.append("category_id", selectedCategory?.value);
      submitData.append("sub_category_id", selectedSubCategory?.value);
      submitData.append("first_price", formData.first_price);
      submitData.append("discount1_price", formData.discount1_price);
      submitData.append("second_price", formData.second_price);
      submitData.append("discount2_price", formData.discount2_price);

      // Add processed images
      submitData.append("thumbnail_image", processedImages.thumbnail, "thumb.webp");
      submitData.append("detail_image", processedImages.detail, "detail.webp");

      await createProductApi(submitData);

      toast.success("Mahsulot muvaffaqiyatli yaratildi!");
      resetForm();
      setShowModal(false);
      loadProducts(currentPage, filterCategory, filterSubCategory, searchName, showPopular);
    } catch (error) {
      console.error("Failed to create product", error);
      toast.error("Mahsulot yaratishda xato. Iltimos, qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      first_price: "",
      discount1_price: "",
      second_price: "",
      discount2_price: "",
      image: null
    });
    setSelectedCategory(null);
    setSelectedSubCategory(null);
    setProcessedImages({ thumbnail: null, detail: null });
    setImageError(null);
    setEditingProduct(null);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowEditModal(true);
  };

  const handleEditSave = async (updatedData) => {
    setEditLoading(true);
    try {
      let requestBody;
      let headers = {};

      // Check if new images are included
      if (updatedData.thumbnail_image && updatedData.detail_image) {
        // Use FormData for image uploads
        const formData = new FormData();

        // Add text fields
        formData.append('name', updatedData.name || '');
        formData.append('description', updatedData.description || '');
        formData.append('category_id', updatedData.category_id || '');
        formData.append('sub_category_id', updatedData.sub_category_id || '');
        formData.append('first_price', updatedData.first_price || '');
        formData.append('discount1_price', updatedData.discount1_price || '');
        formData.append('second_price', updatedData.second_price || '');
        formData.append('discount2_price', updatedData.discount2_price || '');

        // Add image files
        formData.append('thumbnail_image', updatedData.thumbnail_image, 'thumb.webp');
        formData.append('detail_image', updatedData.detail_image, 'detail.webp');

        requestBody = formData;
        // Don't set Content-Type for FormData - let browser set it with boundary
      } else {
        // Use JSON for text-only updates
        requestBody = JSON.stringify(updatedData);
        headers['Content-Type'] = 'application/json';
      }

      const response = await api.put(`/api/products/${editingProduct.id}`, requestBody, { headers });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      toast.success("Mahsulot muvaffaqiyatli yangilandi!");
      setShowEditModal(false);
      setEditingProduct(null);
      loadProducts(currentPage, filterCategory, filterSubCategory, searchName, showPopular); // Refresh the product list
    } catch (error) {
      console.error("Failed to update product", error);
      toast.error("Mahsulotni yangilashda xato. Iltimos, qayta urinib ko'ring.");
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = (product) => {
    setProductToDelete(product);
    setShowConfirmDialog(true);
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;

    setShowConfirmDialog(false);
    setEditLoading(true); // Using editLoading for delete operation

    try {
      await api.delete(`/api/products/${productToDelete.id}`);
      loadProducts(currentPage, filterCategory, filterSubCategory, searchName, showPopular); // Refresh the product list
      toast.success("Mahsulot muvaffaqiyatli o'chirildi!");
    } catch (error) {
      console.error("Failed to delete product", error);
      toast.error("Mahsulotni o'chirishda xato. Iltimos, qayta urinib ko'ring.");
    } finally {
      setEditLoading(false);
      setProductToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowConfirmDialog(false);
    setProductToDelete(null);
  };

  const customSelectStyles = {
    control: (provided) => ({
      ...provided,
      backgroundColor: 'white',
      borderColor: '#6c757d',
      color: '#495057',
      '&:hover': {
        borderColor: '#495057'
      }
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: 'white',
      color: '#495057'
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#6c757d' : state.isFocused ? '#f8f9fa' : 'white',
      color: state.isSelected ? 'white' : '#495057',
      '&:hover': {
        backgroundColor: state.isSelected ? '#6c757d' : '#f8f9fa'
      }
    }),
    singleValue: (provided) => ({
      ...provided,
      color: '#495057'
    }),
    input: (provided) => ({
      ...provided,
      color: '#495057'
    }),
    placeholder: (provided) => ({
      ...provided,
      color: '#6c757d'
    })
  };

  return (
    <div className="container-fluid p-0">
      {/* Mobile top bar with menu button */}
      <div className="d-md-none d-flex align-items-center justify-content-between px-3 py-2 bg-light border-bottom">
        <button
          className="btn btn-outline-dark"
          type="button"
          data-bs-toggle="offcanvas"
          data-bs-target="#mobileSidebar"
          aria-controls="mobileSidebar"
        >
          <span className="navbar-toggler-icon" /> Menyu
        </button>
        <h5 className="m-0 text-dark">Mahsulotlar</h5>
      </div>

      {/* Mobile full-width offcanvas sidebar */}
      <div
        className="offcanvas offcanvas-start d-md-none w-100"
        tabIndex="-1"
        id="mobileSidebar"
        aria-labelledby="mobileSidebarLabel"
      >
        <div className="offcanvas-header bg-light">
          <h5 className="offcanvas-title text-dark" id="mobileSidebarLabel">Navigatsiya</h5>
          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div className="offcanvas-body p-0">
          <Sidebar dismissOnClick />
        </div>
      </div>

      {/* Desktop layout with left sidebar */}
      <div className="row g-0 min-vh-100">
        <aside className="col-12 col-md-3 col-lg-2 d-none d-md-block p-0">
          <Sidebar />
        </aside>
        <main className="col-12 col-md-9 col-lg-10 p-3 p-md-4 bg-light">
          <div className="d-none d-md-flex align-items-center justify-content-between mb-3">
            <h2 className="m-0 text-dark">Mahsulotlar boshqaruvi</h2>
            <button
              className="btn btn-outline-dark"
              onClick={() => setShowModal(true)}
            >
              <i className="fas fa-plus me-2"></i>Mahsulot qo'shish
            </button>
          </div>

          {/* Mobile Add Product Button */}
          <div className="d-md-none mb-3">
            <button
              className="btn btn-outline-dark w-100"
              onClick={() => setShowModal(true)}
            >
              <i className="fas fa-plus me-2"></i>Mahsulot qo'shish
            </button>
          </div>

          {/* Filter Controls */}
          <div className="mb-3">
            <div className="row g-3">
              <div className="col-md-3">
                <label className="form-label">Kategoriya bo'yicha filtrlash</label>
                <Select
                  value={filterCategory}
                  onChange={handleFilterCategoryChange}
                  options={categories}
                  styles={customSelectStyles}
                  placeholder="Barcha kategoriyalar"
                  isClearable
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Pastki kategoriya bo'yicha filtrlash</label>
                <Select
                  value={filterSubCategory}
                  onChange={handleFilterSubCategoryChange}
                  options={subCategories}
                  styles={customSelectStyles}
                  placeholder="Barcha pastki kategoriyalar"
                  isClearable
                  isDisabled={!filterCategory}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Nomi bo'yicha qidirish</label>
                <input
                  type="text"
                  className="form-control"
                  value={searchName}
                  onChange={handleSearchChange}
                  placeholder="Mahsulot nomi"
                />
              </div>
              <div className="col-md-3 d-flex align-items-end">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="popularCheck"
                    checked={showPopular}
                    onChange={handlePopularChange}
                  />
                  <label className="form-check-label" htmlFor="popularCheck">
                    Faqat mashhurlar
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Products Table */}
          <div className="card">
            <div className="card-body">
              <h2 className="card-title mb-3">Mahsulotlar</h2>
              <div className="table-responsive">
                <table className="table table-light table-striped">
                  <thead className="table-dark">
                    <tr>
                      <th>ID</th>
                      <th>Rasm</th>
                      <th>Nomi</th>
                      <th>Kategoriya</th>
                      <th>Pastki kategoriya</th>
                      <th>Birinchi narx</th>
                      <th>Chegirma 1 narxi</th>
                      <th>Ikkinchi narx</th>
                      <th>Chegirma 2 narxi</th>
                      <th>Harakatlar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 ? (
                      <tr>
                        <td colSpan="10" className="text-center py-4">
                          Mahsulotlar topilmadi. Birinchi mahsulotingizni yaratish uchun "Mahsulot qo'shish" tugmasini bosing.
                        </td>
                      </tr>
                    ) : (
                      products.map((product) => (
                        <tr key={product.id}>
                          <td>{product.id}</td>
                          <td>
                            {product.thumb_image_path && (
                              <img
                                src={`${process.env.REACT_APP_API_URL || "http://localhost:4000"}${product.thumb_image_path}`}
                                alt={product.name}
                                style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                                className="rounded"
                              />
                            )}
                          </td>
                          <td>{product.name}</td>
                          <td>{product.category_name}</td>
                          <td>{product.sub_category_name}</td>
                          <td>${product.first_price}</td>
                          <td>${product.discount1_price}</td>
                          <td>${product.second_price}</td>
                          <td>${product.discount2_price}</td>
                          <td>
                            <button 
                              className="btn btn-sm btn-outline-primary me-2"
                              onClick={() => handleEdit(product)}
                            >
                              <FiEdit2 />
                            </button>
                            <button 
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(product.id)}
                            >
                              <FiTrash2 />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(total / pageSize)}
            onPageChange={handlePageChange}
          />
        </main>
      </div>

      {/* Product Creation Modal */}
      <div className={`modal fade ${showModal ? 'show' : ''}`} style={{ display: showModal ? 'block' : 'none' }} tabIndex="-1">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Yangi mahsulot qo'shish</h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                aria-label="Close"
              ></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Kategoriya *</label>
                      <Select
                        value={selectedCategory}
                        onChange={setSelectedCategory}
                        options={categories}
                        styles={customSelectStyles}
                        placeholder="Kategoriyani tanlang"
                        isClearable
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Pastki kategoriya *</label>
                      <Select
                        value={selectedSubCategory}
                        onChange={setSelectedSubCategory}
                        options={subCategories}
                        styles={customSelectStyles}
                        placeholder="Pastki kategoriyani tanlang"
                        isClearable
                        isDisabled={!selectedCategory}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Mahsulot nomi *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Mahsulot nomini kiriting"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Tavsif</label>
                  <textarea
                    className="form-control"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Mahsulot tavsifini kiriting"
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label">Mahsulot rasmi</label>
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
                      Rasm qayta ishlanmoqda...
                    </div>
                  )}
                  {imageError && (
                    <div className="mt-2 text-danger small">
                      {imageError}
                    </div>
                  )}
                  {formData.image && !imageProcessing && !imageError && (
                    <div className="mt-2">
                      <img
                        src={URL.createObjectURL(formData.image)}
                        alt="Preview"
                        style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                        className="rounded"
                      />
                      <div className="text-success small mt-1">
                        ✓ Rasm muvaffaqiyatli qayta ishlandi (400x400 thumbnail + 800x800 detail)
                      </div>
                    </div>
                  )}
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Birinchi narx</label>
                      <input
                        type="text"
                        className="form-control"
                        id="first_price"
                        name="first_price"
                        value={formData.first_price}
                        onChange={handleInputChange}
                        placeholder="Birinchi narxni kiriting"
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Chegirma 1 narxi</label>
                      <input
                        type="text"
                        className="form-control"
                        name="discount1_price"
                        value={formData.discount1_price}
                        onChange={handleInputChange}
                        placeholder="Chegirma 1 narxini kiriting"
                      />
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Ikkinchi narx</label>
                      <input
                        type="text"
                        className="form-control"
                        name="second_price"
                        value={formData.second_price}
                        onChange={handleInputChange}
                        placeholder="Ikkinchi narxni kiriting"
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Chegirma 2 narxi</label>
                      <input
                        type="text"
                        className="form-control"
                        name="discount2_price"
                        value={formData.discount2_price}
                        onChange={handleInputChange}
                        placeholder="Chegirma 2 narxini kiriting"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="btn btn-outline-dark"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Yaratilmoqda...
                    </>
                  ) : (
                    'Mahsulot yaratish'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Edit Product Modal */}
      <EditProductModal
        product={editingProduct}
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingProduct(null);
        }}
        onSave={handleEditSave}
        loading={editLoading}
      />

      {/* Bootstrap Confirmation Dialog */}
      <BootstrapConfirmationDialog
        isOpen={showConfirmDialog}
        title="Mahsulotni o'chirish"
        message={`"${productToDelete?.name}" mahsulotini o'chirishga ishonchingiz komilmi? Bu amalni bekor qilib bo'lmaydi.`}
        confirmText="O'chirish"
        cancelText="Bekor qilish"
        confirmVariant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        loading={editLoading}
      />

      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
}