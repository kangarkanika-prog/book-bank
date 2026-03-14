// --- 1. DOM Elements ---
const bookGrid = document.getElementById('bookGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const categoryButtons = document.querySelectorAll('.categories button');

// --- 2. Fetch Books from API on Page Load ---
async function fetchBooks(query = 'programming') {
    // Show loading message
    bookGrid.innerHTML = '<p style="text-align:center; width:100%;">Loading books...</p>';

    try {
        // Using Open Library API (Free, No Key Required)
        const response = await fetch(`https://openlibrary.org/search.json?q=${query}&limit=30`);
        const data = await response.json();

        displayBooks(data.docs);
    } catch (error) {
        console.error(error);
        bookGrid.innerHTML = '<p style="text-align:center;">Error loading books. Please refresh.</p>';
    }
}

// --- 3. Display Books on Page ---
function displayBooks(books) {
    bookGrid.innerHTML = ''; // Clear loading message

    if (books.length === 0) {
        bookGrid.innerHTML = '<p>No books found.</p>';
        return;
    }

    books.forEach(book => {
        // Get book details
        const title = book.title || "Unknown Title";
        const author = book.author_name ? book.author_name[0] : "Unknown Author";
        
        // Get cover image
        const coverUrl = book.cover_i 
            ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` 
            : 'https://placehold.co/220x200/2c3e50/FFF?text=No+Cover';

        // Random location for demo
        const locations = ["Block A, Shelf 1", "Block B, Shelf 3", "Block C, Shelf 2", "Main Library"];
        const location = locations[Math.floor(Math.random() * locations.length)];

        // Random availability (70% available)
        const isAvailable = Math.random() > 0.3;
        const badgeClass = isAvailable ? 'badge' : 'badge borrowed';
        const btnClass = isAvailable ? 'btn-borrow' : 'btn-waitlist';
        const btnText = isAvailable ? 'Borrow This Book' : 'Join Waitlist';

        // Create card HTML
        const card = document.createElement('div');
        card.classList.add('book-card');
        
        card.innerHTML = `
            <div class="book-image">
                <img src="${coverUrl}" alt="${title}" onerror="this.src='https://placehold.co/220x200?text=No+Cover'">
                <span class="${badgeClass}">${isAvailable ? 'Available' : 'Borrowed'}</span>
            </div>
            <div class="book-info">
                <h3>${title.substring(0, 25)}${title.length > 25 ? '...' : ''}</h3>
                <p class="author">by ${author}</p>
                <p class="location"><i class="fas fa-map-marker-alt"></i> ${location}</p>
                <button class="${btnClass}" onclick="openModal('${title}', '${author}', '${location}', ${isAvailable})">${btnText}</button>
            </div>
        `;
        
        bookGrid.appendChild(card);
    });
}

// --- 4. Search Function ---
searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) {
        fetchBooks(query);
    }
});

// Allow pressing Enter to search
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) {
            fetchBooks(query);
        }
    }
});

// --- 5. Category Filter ---
categoryButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        categoryButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.getAttribute('data-category');
        fetchBooks(category); // Search by category
    });
});

// --- 6. Modal Functions ---
const modal = document.getElementById('requestModal');
const closeModalSpan = document.querySelector('.close-modal');
const confirmBtn = document.getElementById('confirmBorrowBtn');
let selectedBook = null;

window.openModal = function(title, author, location, isAvailable) {
    if (!isAvailable) {
        alert("This book is currently unavailable.");
        return;
    }

    selectedBook = { title, author, location };
    
    document.getElementById('modalBookTitle').innerText = title;
    document.getElementById('modalBookAuthor').innerText = author;
    document.getElementById('modalBookLocation').innerText = location;
    
    modal.style.display = 'flex';
};

function closeModal() {
    modal.style.display = 'none';
}

closeModalSpan.addEventListener('click', closeModal);

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// --- 7. Confirm Borrowing ---
confirmBtn.addEventListener('click', () => {
    if (selectedBook) {
        closeModal();
        alert(`Request Sent! Please pick up "${selectedBook.title}" from ${selectedBook.location}.`);
    }
});

// --- 8. Load Books on Page Start ---
document.addEventListener('DOMContentLoaded', () => {
    // Load default books when page opens
    fetchBooks('best books'); 
});
async function borrowBook(studentId, bookId) {
    // 1. Optional: Ask for confirmation
    if(!confirm("Are you sure you want to borrow this book?")) return;

    try {
        // 2. Send data to your backend
        const response = await fetch('/api/borrow-book', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                student_id: studentId,
                book_id: bookId
            })
        });

        // 3. Check if it worked
        if (response.ok) {
            alert("Book borrowed successfully!");
            // You might want to disable the button here
            document.querySelector('.borrow-btn').disabled = true;
        } else {
            alert("Error: Book might already be borrowed.");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong.");
    }
}