import React, { useEffect, useState } from "react";
import Product from "./Product";
import {Button} from 'react-bootstrap'

export default function ProductList(){
    const [produits,setProduits]=useState([]);
    const [categories, setCategoryList] = useState([])
    const [searchInput,setsearchhInput]=useState();
    const [currentCategory,setcurrentCategory]=useState('');
    const [error,seterror]=useState('');
    const [loading,setLoading]=useState(true);
    const getData=async ()=>{
        await fetch('https://fakestoreapi.com/products')
            .then(response => {
                if (response.ok) {
                    return response.json();
                }
                return Promise.reject('Products fetch failed')
            })
        .then(data=>setProduits(data))

        .catch(apiError => seterror(apiError))
        .finally(() => setLoading(false))
    }
    const getCategory=async ()=>{
        await fetch('https://fakestoreapi.com/products/categories')
        .then(reponse=>reponse.json())
        .then(data=>setCategoryList(data))
    }

    const displayCategories = () => {
        return categories.map((category, key) =>
            <Button key={key}
                    className={'btn ' + (currentCategory === category ? 'btn-dark' : 'btn-secondary')}
                    onClick={(e) => {
                        e.preventDefault()
                        setcurrentCategory(category)

                    }}>
                {category}
            </Button>
        )
    }
    const displayProduct=()=>{
        let productsTemp = produits 
        if(searchInput!==undefined){
            productsTemp= produits.filter( product =>{
                return product.id.toString().startsWith(searchInput) 
                || product.title.startsWith(searchInput)
                || product.description.includes(searchInput)
            })
        }
        if(currentCategory !== undefined){
            productsTemp= productsTemp.filter( product =>{
                return product.category === currentCategory
            })
        }
        
        if (productsTemp.length > 0 ){
                return productsTemp.map((product,index)=>(
                    <Product product={product} index={index}/>
                    )
                )}
        return <td colSpan={7}>No items</td>
            
        }

    useEffect(()=>{
        getData()
        getCategory()
    },[])

    const handelSearch=(e)=>{
        e.preventDefault();
        const Input = document.getElementById('search');
        setsearchhInput(Input.value)
    }
    
    return(

        <div className="container-fluix mx-auto w-75 my-5">
            {loading && <div className="spinner-border-container d-flex justify-content-center align-items-center position-fixed z-3 top-0">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        }
           {error && <div className="alert alert-danger alert-dismissible fade show" role="alert">
               <strong>Error!</strong> {error}.
                <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>}
            <h2>Search :</h2>
            <form >
                <div className="row g-3 align-items-center">
                    <div className="col-auto">
                        <label for="search" className="col-form-label">Search</label>
                    </div>
                    <div className="col-auto">
                        <input type="text" className="form-control"  id="search" />
                    </div>
                    <div className="col-auto">
                    <Button type="submit" onClick={handelSearch}  className="btn btn-primary">search</Button>
                    </div>
                    <div className="col-auto">
                    <Button type="submit" onClick={(e) => {  e.preventDefault() ;
                        setsearchhInput(undefined) 
                        setcurrentCategory(undefined) 
                        }} className="btn btn-primary">rest</Button>
                    </div>
                    
                </div>
            </form>
            <div className="row g-3 align-items-center">
                <div className="btn-group">
                    {displayCategories()}
                </div>
            </div>
            
            <h1>Liste des produits :</h1>
            {
            <table className="table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Price</th>
                        <th>Description</th>
                        <th>Category</th>
                        <th>Image</th>
                        
                    </tr>
                </thead>
                <tbody>
                    {displayProduct()}
                </tbody>
                
            </table>
           
}
        </div>
    )
}