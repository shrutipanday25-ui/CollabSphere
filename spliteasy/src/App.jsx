
import { useState } from "react";
import "./App.css";

function App() {
  const [friendName, setFriendName] = useState("");
  const [friends, setFriends] = useState([]);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");

  const [expenses, setExpenses] = useState([]);

  // Add Friend
  function addFriend() {
    const name = friendName.trim();

    if (name === "") {
      alert("Please enter a friend's name");
      return;
    }

    if (friends.length >= 6) {
      alert("Maximum 6 friends allowed");
      return;
    }

    if (friends.some(
      (friend) => friend.toLowerCase() === name.toLowerCase()
    )) {
      alert("Friend already exists");
      return;
    }

    setFriends([...friends, name]);
    setFriendName("");
  }

  // Add Expense
  function addExpense() {
    if (friends.length < 2) {
      alert("Add at least 2 friends first");
      return;
    }

    if (description.trim() === "") {
      alert("Please enter expense description");
      return;
    }

    if (amount === "" || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    if (paidBy === "") {
      alert("Please select who paid");
      return;
    }

    const newExpense = {
      id: Date.now(),
      description: description.trim(),
      amount: Number(amount),
      paidBy: paidBy,
    };

    setExpenses([...expenses, newExpense]);

    setDescription("");
    setAmount("");
    setPaidBy("");
  }

  // Delete Expense
  function deleteExpense(id) {
    setExpenses(
      expenses.filter((expense) => expense.id !== id)
    );
  }

  // Calculate Total Spent
  const totalSpent = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  // Calculate Equal Share
  const equalShare =
    friends.length > 0
      ? totalSpent / friends.length
      : 0;

  return (
    <div className="app">

      {/* Header */}
      <header className="header">
        <h1>SplitEasy</h1>
        <p>Split expenses. Stay friends.</p>
      </header>

      <main className="container">

        {/* Create Group */}
        <section className="card">
          <h2>Create Your Group</h2>
          <p>Add your friends to split expenses together.</p>

          <div className="friend-form">
            <input
              type="text"
              placeholder="Enter friend's name"
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
            />

            <button onClick={addFriend}>
              Add Friend
            </button>
          </div>
        </section>

        {/* Friends List */}
        <section className="card">
          <h2>Your Friends ({friends.length})</h2>

          {friends.length === 0 ? (
            <p>No friends added yet.</p>
          ) : (
            <ul>
              {friends.map((friend, index) => (
                <li key={index}>{friend}</li>
              ))}
            </ul>
          )}
        </section>

        {/* Add Expense */}
        <section className="card">
          <h2>Add Expense</h2>

          <input
            type="text"
            placeholder="Expense description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <input
            type="number"
            min="0.01"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <select
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
          >
            <option value="">Who paid?</option>

            {friends.map((friend, index) => (
              <option key={index} value={friend}>
                {friend}
              </option>
            ))}
          </select>

          <button onClick={addExpense}>
            Add Expense
          </button>
        </section>

        {/* Expense List */}
        <section className="card">
          <h2>Expense List</h2>

          {expenses.length === 0 ? (
            <p>No expenses added yet.</p>
          ) : (
            expenses.map((expense) => (
              <div className="expense-item" key={expense.id}>
                <div>
                  <h3>{expense.description}</h3>
                  <p>
                    ₹{expense.amount} paid by {expense.paidBy}
                  </p>
                </div>

                <button
                  onClick={() => deleteExpense(expense.id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </section>

        {/* Summary */}
        <section className="card">
          <h2>Expense Summary</h2>

          <div className="summary-item">
            <p>Total Spent</p>
            <h2>₹{totalSpent.toFixed(2)}</h2>
          </div>

          <div className="summary-item">
            <p>Equal Share Per Person</p>
            <h2>₹{equalShare.toFixed(2)}</h2>
          </div>
        </section>

      </main>
    </div>
  );
}

export default App;
