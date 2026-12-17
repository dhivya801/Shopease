import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DataSharing = () => {
    const [storage, setStorage] = useState({
        id: sessionStorage.getItem("id") || "",
        name: sessionStorage.getItem("name") || "",
        price: sessionStorage.getItem("price") || "",
        desc: sessionStorage.getItem("desc") || ""
    });

    const handleChange = (e) => {
        setStorage({ ...storage, [e.target.name]: e.target.value });
        sessionStorage.setItem(e.target.name, e.target.value);
    };

    const postData = (e) => {
        e.preventDefault();
        //axios.post('http://localhost:5000/addProduct', storage)
        //axios.put(`http://localhost:5000/addProduct/${storage.id}`, storage)
        axios.delete(`http://localhost:5000/addProduct/${storage.id}`, storage)
            .then(res => console.log("Saved:", res.data))
           
    };

    useEffect(() => {
       
        axios.get("http://localhost:5000/addProduct")
            .then(res => console.log("Fetched:", res.data))
            
    }, []);

    return (
        <>
            <form onSubmit={postData}>
                <input name="id" placeholder='Id' onChange={handleChange} value={storage.id} /> <br /><br />
                <input name="name" placeholder='Name' onChange={handleChange} value={storage.name} /><br /><br />
                <input name="price" placeholder='Price' onChange={handleChange} value={storage.price} /><br /><br />
                <input name="desc" placeholder='Description' onChange={handleChange} value={storage.desc} /><br />
                <button type="submit">POST</button>
            </form>
        </>
    );
};

export default DataSharing;
