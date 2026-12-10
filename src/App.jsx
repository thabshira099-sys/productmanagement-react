
import { useState, useEffect, useRef, useMemo,useCallback,memo} from 'react';
import './App.css';
import './index.css';
function App() {
  // const renderCount = useRef(0);

  // renderCount.current++;

  // console.log("App rendered:", renderCount.current);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  const nameInputRef = useRef(null);

  const [search, setSearch] = useState('');

  const [products, setProducts] = useState(() => {

    const storedProducts = localStorage.getItem('products');

    return storedProducts ? JSON.parse(storedProducts) : []; 

  });

  const [editId, setEditId] = useState(null);




  useEffect(() => {

    localStorage.setItem('products', JSON.stringify(products));

    console.log("Products saved to localStorage:", products);

  }, [products]);


  

  useEffect(() => {

    async function fetchProducts() {

      try {

        const response = await fetch(
          'http://localhost:3000/products'
        );

        const data = await response.json();

        setProducts(data);

        console.log('Products fetched:', data);

      } catch (error) {

        console.log('Error fetching products:', error);

      }

    }

    fetchProducts();

  }, []);

  async function handleAddProduct() {

    if (name.trim() === '' || price.trim() === '') {

      alert('Please enter a valid name and price');

      return;

    }

    const newProduct = {
      name: name,
      description: description,
      price: price
    };

    try {

      const response = await fetch(
        'http://localhost:3000/products',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify(newProduct)
        }
      );

      if (!response.ok) {
        throw new Error('Failed to add product');
      }

      const savedProduct = await response.json();

      setProducts((prevProducts) => [
        ...prevProducts,
        savedProduct
      ]);

      setName('');
      setDescription('');
      setPrice('');

      console.log('Product added:', savedProduct);

    } catch (error) {

      console.error('Error adding product:', error);

      alert('Unable to add product');

    }

  }
  const  handleDeleteProduct=useCallback(async(id) => {
    console.log('rerenderend handleDeleteProduct:');

    try {

      const response = await fetch(
        `http://localhost:3000/products/${id}`,
        {
          method: 'DELETE'
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete product');
      }

      console.log('Deleted successfully:', id);

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product.id !== id)
      );

      if (editId === id) {

        setEditId(null);
        setName('');
        setDescription('');
        setPrice('');

      }

    } catch (error) {

      console.error('Delete error:', error);

      alert('Unable to delete product');

    }

  }, [editId]);


  

const handleEditProduct=useCallback((product) => {
    console.log('Editing product:', product);

    setEditId(product.id);

    setName(product.name);
    setDescription(product.description);
    setPrice(product.price);

    nameInputRef.current?.focus();

  },[]);


  async function handleUpdateProduct() {

    if (name.trim() === '' || price.trim() === '') {

      alert('Please enter a valid name and price');

      return;

    }

    const updatedProduct = {
      name: name,
      description: description,
      price: price
    };

    try {

      const response = await fetch(
        `http://localhost:3000/products/${editId}`,
        {
          method: 'PUT',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify(updatedProduct)
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update product');
      }

      const savedProduct = await response.json();

      console.log('Product updated in API:', savedProduct);

      setProducts((prevProducts) =>
        prevProducts.map((product) =>
          product.id === editId ? savedProduct : product
        )
      );

      setEditId(null);
      setName('');
      setDescription('');
      setPrice('');

    } catch (error) {

      console.log('Error:', error);

      alert('Unable to update product');

    }

  }

  const filteredProducts = useMemo(() => {

    console.log("Filtering ");

    return products.filter((product) =>
      product.name.toLowerCase().includes(search.toLowerCase())
    );

  }, [products, search]);

  return ( 
    <div className="bg-white min-h-screen flex flex-col items-center justify-center p-4">

      <h1 className="text-3xl font-bold mb-4">
        Product List
      </h1>

      <input
        type="text"
        placeholder="search product"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="border border-gray-300 rounded p-2 mb-2 w-full"
      />


      <div className="w-full max-w-md">
        <input
          type="text"
          ref={nameInputRef}
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border border-gray-300 rounded p-2 mb-2 w-full"
        />
        <input
          type="text"
          placeholder="Product Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border border-gray-300 rounded p-2 mb-2 w-full"
        />
        <input
          type="text"
          placeholder="Product Price"
          value={price}
          onChange={(e) =>
            setPrice(e.target.value.replace(/[^0-9]/g, ''))
          }
          className="border border-gray-300 rounded p-2 mb-2 w-full"
        />
        <button
          onClick={editId !== null ? handleUpdateProduct : handleAddProduct}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded p-2 w-full"
        >
          {editId !== null ? 'Update Product' : 'Add Product'}
        </button>


        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4 w-full">

          {filteredProducts.map((product) => (

            <ProductItem
              key={product.id}
              product={product}
              handleEditProduct={handleEditProduct}
              handleDeleteProduct={handleDeleteProduct}
            />

          ))}

        </div>

      </div>

    </div>

  );

}
const ProductItem = memo(({product, handleEditProduct,handleDeleteProduct}) => {
    console.log("Rendering ProductItem:", product.name);

  return (

    <div className="border border-gray-300 rounded p-4">

      <h2 className="text-xl font-bold">
        {product.name}
      </h2>

      <p className="text-gray-600">
        {product.description}
      </p>

      <p className="text-gray-800 font-semibold">
        {product.price}
      </p>
      


      <div className="flex gap-2 mt-3">

        <button
          onClick={() => handleEditProduct(product)}
          className="bg-green-500 hover:bg-green-600 text-white rounded px-3 py-2"
        >
          Edit
        </button>


        <button
          onClick={() => handleDeleteProduct(product.id)}
          className="bg-red-500 hover:bg-red-600 text-white rounded px-3 py-2"
        >
          Delete
        </button>
        

      </div>

    </div>

  );

});
export default App;
