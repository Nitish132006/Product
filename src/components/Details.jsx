import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const Details = () => {
  const [data, setData] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [editProduct, setEditProduct] = useState({
    product: '',
    price: '',
    productDetails: '',
    quantity: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/products', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const result = await res.json();
        setData(result);
      } catch (err) {
        toast.error('Failed to load products');
      }
    };

    fetchData();
  }, []);


  const handleDelete = async (index) => {
    const productId = data[index]._id;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) throw new Error('Delete failed');

      const updated = [...data];
      updated.splice(index, 1);
      setData(updated);
      toast.success('Product deleted');
    } catch (err) {
      toast.error('Error deleting product');
    }
  };

  
  const handleEdit = (index) => {
    setEditIndex(index);
    setEditProduct({ ...data[index] });
  };

 
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditProduct((prev) => ({
      ...prev,
      [name]: value
    }));
  };


  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/products/${editProduct._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editProduct)
      });

      if (!res.ok) throw new Error('Update failed');

      const updated = [...data];
      updated[editIndex] = editProduct;
      setData(updated);
      setEditIndex(null);
      toast.success('Product updated');
    } catch (err) {
      toast.error('Error updating product');
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Product Details</h2>
      {data.length === 0 ? (
        <p className="text-center">No products submitted.</p>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Price</th>
              <th>Details</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr key={item._id}>
                <td>{index + 1}</td>
                <td>
                  {editIndex === index ? (
                    <input
                      type="text"
                      name="product"
                      value={editProduct.product}
                      onChange={handleEditChange}
                      className="form-control"
                    />
                  ) : (
                    item.product
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <input
                      type="number"
                      name="price"
                      value={editProduct.price}
                      onChange={handleEditChange}
                      className="form-control"
                    />
                  ) : (
                    item.price
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <input
                      type="text"
                      name="productDetails"
                      value={editProduct.productDetails}
                      onChange={handleEditChange}
                      className="form-control"
                    />
                  ) : (
                    item.productDetails
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <input
                      type="number"
                      name="quantity"
                      value={editProduct.quantity}
                      onChange={handleEditChange}
                      className="form-control"
                    />
                  ) : (
                    item.quantity
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <>
                      <button className="btn btn-success btn-sm me-2" onClick={handleSave}>
                        Save
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => setEditIndex(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="btn btn-primary btn-sm me-2" onClick={() => handleEdit(index)}>
                        Update
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(index)}>
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Details;
