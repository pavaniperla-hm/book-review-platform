import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Form } from "react-bootstrap";

// API base URLs (Ingress will route these correctly)
const BOOKS_API = "/api/books";
const REVIEWS_API = "/api/reviews";

// Helper to render stars
const renderStars = (rating) => {
  const full = Math.floor(rating || 0);
  const half = (rating || 0) - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <span style={{ color: "gold" }}>
      {"★".repeat(full)}
      {half && "☆"}
      {"☆".repeat(empty)}
    </span>
  );
};

function App() {
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ username: "", rating: "", comment: "" });
  const [newBook, setNewBook] = useState({ title: "", author: "", year: "" });
  const [averageRatings, setAverageRatings] = useState({});

  // Fetch books + ratings
  const fetchBooksAndRatings = async () => {
    try {
      const booksRes = await fetch(BOOKS_API);
      const booksData = await booksRes.json();
      setBooks(booksData || []);

      const ratings = {};
      await Promise.all(
        (booksData || []).map(async (book) => {
          const r = await fetch(`${REVIEWS_API}/${book._id}`)
            .then(res => res.json())
            .catch(() => []);
          ratings[book._id] = r.length
            ? r.reduce((s, x) => s + Number(x.rating), 0) / r.length
            : 0;
        })
      );
      setAverageRatings(ratings);
    } catch (err) {
      console.error("Error loading books/ratings:", err);
    }
  };

  useEffect(() => {
    fetchBooksAndRatings();
  }, []);

  // Load reviews for selected book
  const loadReviews = (bookId) => {
    setSelectedBook(bookId);
    fetch(`${REVIEWS_API}/${bookId}`)
      .then(res => res.json())
      .then(data => setReviews(data || []))
      .catch(err => {
        console.error(err);
        setReviews([]);
      });
  };

  // Submit new review
  const submitReview = () => {
    if (!selectedBook) return;
    fetch(`${REVIEWS_API}/${selectedBook}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newReview)
    })
      .then(() => {
        setNewReview({ username: "", rating: "", comment: "" });
        loadReviews(selectedBook);
        fetchBooksAndRatings();
      })
      .catch(err => console.error(err));
  };

  // Submit new book
  const submitBook = () => {
    fetch(BOOKS_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBook)
    })
      .then(() => {
        setNewBook({ title: "", author: "", year: "" });
        fetchBooksAndRatings();
      })
      .catch(err => console.error(err));
  };

  return (
    <Container className="my-4">
      <h1 className="text-center mb-4" style={{ color: "#2c3e50" }}>
        📚 Book Review Platform
      </h1>

      {/* Add New Book */}
      <Card className="mb-4 p-3 shadow-sm">
        <h4>Add New Book</h4>
        <Form className="d-flex gap-2 flex-wrap">
          <Form.Control
            placeholder="Title"
            value={newBook.title}
            onChange={e => setNewBook({ ...newBook, title: e.target.value })}
          />
          <Form.Control
            placeholder="Author"
            value={newBook.author}
            onChange={e => setNewBook({ ...newBook, author: e.target.value })}
          />
          <Form.Control
            placeholder="Year"
            value={newBook.year}
            onChange={e => setNewBook({ ...newBook, year: e.target.value })}
          />
          <Button variant="success" onClick={submitBook}>Add Book</Button>
        </Form>
      </Card>

      {/* Books List */}
      <Row xs={1} md={2} lg={3} className="g-4">
        {books.map(b => (
          <Col key={b._id}>
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <Card.Title>{b.title}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">
                  {b.author} ({b.year})
                </Card.Subtitle>
                <Card.Text>
                  {averageRatings[b._id] && averageRatings[b._id] > 0 ? (
                    <>Average Rating: {renderStars(averageRatings[b._id])} ({averageRatings[b._id].toFixed(1)})</>
                  ) : "No ratings yet"}
                </Card.Text>
                <Button variant="primary" onClick={() => loadReviews(b._id)}>
                  View Reviews
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Reviews Section */}
      {selectedBook && (
        <Card className="mt-4 p-3 shadow-sm">
          <h4>Reviews</h4>
          {reviews.length === 0 && <p>No reviews yet.</p>}
          <ul>
            {reviews.map(r => (
              <li key={r._id}>
                <strong>{r.username}</strong>: {r.comment} (⭐ {r.rating})
              </li>
            ))}
          </ul>

          <h5 className="mt-3">Add Review</h5>
          <Form className="d-flex gap-2 flex-wrap">
            <Form.Control
              placeholder="Your Name"
              value={newReview.username}
              onChange={e => setNewReview({ ...newReview, username: e.target.value })}
            />
            <Form.Control
              placeholder="Rating (1-5)"
              value={newReview.rating}
              onChange={e => setNewReview({ ...newReview, rating: e.target.value })}
            />
            <Form.Control
              placeholder="Comment"
              value={newReview.comment}
              onChange={e => setNewReview({ ...newReview, comment: e.target.value })}
            />
            <Button variant="warning" onClick={submitReview}>Submit Review</Button>
          </Form>
        </Card>
      )}
    </Container>
  );
}

export default App;
