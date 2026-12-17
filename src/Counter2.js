
import React, { useState, useEffect } from "react";
import axios from "axios";
/*function Box({ name, count, msg }) {
  return (
    <div>
      <h3>Student Profile</h3>
      <p>Name: {name}</p>
      <p>Count: {count}</p>
      <p>Message: {msg}</p>
    </div>
  );
}

const Counter2 = () => {
  const [name, setName] = useState("Alex");
  const [count, setCount] = useState(0);
  const [msg, setMsg] = useState("Welcome");

  useEffect(() => {
    if (count > 0) {
      setMsg("You clicked " + count + " times");
    }
  }, [count]);

  return (
    <div>
      <h1>My Webpage</h1>

      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <button onClick={() => setCount(count + 1)}>
        Click Me
      </button>

      <hr />

      <Box name={name} count={count} msg={msg} />
    </div>
  );
};*/
function Counter2(){
    const [value, setValue] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    axios.get("http://localhost:5000/data")
      .then((res) => {
        setValue(res.data);
      });
  }, []);

  function trackers(event) {
    setSearch(event.target.value);
  }

  const order = value.filter((item) => {
    return item.orderNumber == search;
  });

  return (
    <div>

      {/* Header */}
      <div style={{
        background: "green",
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 20px"
      }}>
        <h2>Track Order</h2>
        <h4 onClick={() => alert("Cancelled")}>CANCEL</h4>
      </div>

      {/* Search */}
      <center>
        <input
          type="text"
          placeholder="Enter Order Number"
          value={search}
          onChange={trackers}
        />
      </center>

      {/* Order Details */}
      {search !== "" && order.length > 0 ? (
        order.map((item) => (
          <div key={item.id}>

            <div style={{
              display: "flex",
              justifyContent: "space-around",
              margin: "10px"
            }}>

              <div style={{
                border: "1px solid gray",
                padding: "30px",
                textAlign: "center",
                width: "40%"
              }}>
                <h3>ESTIMATED TIME</h3>
                <p>{item.estimatedTime}</p>
              </div>

              <div style={{
                border: "1px solid gray",
                padding: "30px",
                textAlign: "center",
                width: "40%"
              }}>
                <h3>ORDER NUMBER</h3>
                <p>#{item.orderNumber}</p>
              </div>

            </div>

            {/* Order Tracking */}
            <center>
              <div style={{ marginTop: "30px" }}>

                <h3>● Order Placed</h3>
                <p>We have received your order</p>

                <h3>● Order Confirmed</h3>
                <p>Your order has been confirmed</p>

                <h3>● Order Processed</h3>
                <p>We are preparing your order</p>

                <h3>● Ready to Pickup</h3>
                <p>Your order is ready for pickup</p>

                <button
                  style={{
                    background: "blue",
                    color: "white",
                    borderRadius: "30px",
                    padding: "10px 50px",
                    fontSize: "20px"
                  }}
                  onClick={() => alert("Order Details")}
                >
                  order
                </button>

              </div>
            </center>

          </div>
        ))
      ) : search !== "" ? (
        <center>
          <h3>Order Not Found</h3>
        </center>
      ) : null}

    </div>
  );
  
}

export default Counter2;
