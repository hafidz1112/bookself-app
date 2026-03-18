document.addEventListener('DOMContentLoaded', function () {
  const books = [];
  const STORAGE_KEY = 'BOOKSHELF_APP';
  const RENDER_EVENT = 'render-book';

  const bookForm = document.getElementById('bookForm');
  const bookFormIsComplete = document.getElementById('bookFormIsComplete');
  const bookFormSubmitSpan = document.querySelector('#bookFormSubmit span');
  const searchBookForm = document.getElementById('searchBook');

  // --- 1. Fitur Interaktif UI ---

  // Mengubah teks tombol submit saat checkbox dicentang
  bookFormIsComplete.addEventListener('change', function () {
    if (this.checked) {
      bookFormSubmitSpan.innerText = 'Selesai dibaca';
    } else {
      bookFormSubmitSpan.innerText = 'Belum selesai dibaca';
    }
  });

  // --- 2. Logika Storage ---

  function isStorageExist() {
    if (typeof (Storage) === undefined) {
      alert('Browser kamu tidak mendukung local storage');
      return false;
    }
    return true;
  }

  function saveData() {
    if (isStorageExist()) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
      document.dispatchEvent(new Event(RENDER_EVENT));
    }
  }

  function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    let data = JSON.parse(serializedData);

    if (data !== null) {
      for (const book of data) {
        books.push(book);
      }
    }
    document.dispatchEvent(new Event(RENDER_EVENT));
  }

  // --- 3. Manipulasi Data ---

  bookForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const title = document.getElementById('bookFormTitle').value;
    const author = document.getElementById('bookFormAuthor').value;
    const year = parseInt(document.getElementById('bookFormYear').value);
    const isComplete = bookFormIsComplete.checked;

    const id = +new Date(); // Generate ID unik pakai timestamp
    const bookObject = { id, title, author, year, isComplete };
    
    books.push(bookObject);
    saveData();
    
    bookForm.reset();
    bookFormSubmitSpan.innerText = 'Belum selesai dibaca'; // Reset teks tombol
  });

  function toggleBookStatus(bookId) {
    const bookTarget = books.find((book) => book.id === bookId);
    if (bookTarget == null) return;

    bookTarget.isComplete = !bookTarget.isComplete;
    saveData();
  }

  function removeBook(bookId) {
    const bookIndex = books.findIndex((book) => book.id === bookId);
    if (bookIndex === -1) return;

    books.splice(bookIndex, 1);
    saveData();
  }

  // --- 4. Rendering DOM ---

  function makeBookElement(bookObject) {
    const { id, title, author, year, isComplete } = bookObject;

    // Kontainer Buku
    const container = document.createElement('div');
    container.setAttribute('data-bookid', id);
    container.setAttribute('data-testid', 'bookItem');

    const titleElement = document.createElement('h3');
    titleElement.setAttribute('data-testid', 'bookItemTitle');
    titleElement.innerText = title;

    const authorElement = document.createElement('p');
    authorElement.setAttribute('data-testid', 'bookItemAuthor');
    authorElement.innerText = `Penulis: ${author}`;

    const yearElement = document.createElement('p');
    yearElement.setAttribute('data-testid', 'bookItemYear');
    yearElement.innerText = `Tahun: ${year}`;

    const actionContainer = document.createElement('div');

    // Tombol Pindah Rak
    const completeButton = document.createElement('button');
    completeButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
    completeButton.innerText = isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
    completeButton.addEventListener('click', function () {
      toggleBookStatus(id);
    });

    // Tombol Hapus
    const deleteButton = document.createElement('button');
    deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
    deleteButton.innerText = 'Hapus Buku';
    deleteButton.addEventListener('click', function () {
      if (confirm(`Hapus buku "${title}"?`)) {
        removeBook(id);
      }
    });

    actionContainer.append(completeButton, deleteButton);
    container.append(titleElement, authorElement, yearElement, actionContainer);

    return container;
  }

  // Pencarian (Opsional)
  searchBookForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const query = document.getElementById('searchBookTitle').value.toLowerCase();
    renderBooks(query);
  });

  document.addEventListener(RENDER_EVENT, function () {
    renderBooks();
  });

  function renderBooks(searchQuery = '') {
    const incompleteList = document.getElementById('incompleteBookList');
    const completeList = document.getElementById('completeBookList');

    incompleteList.innerHTML = '';
    completeList.innerHTML = '';

    for (const book of books) {
      if (searchQuery && !book.title.toLowerCase().includes(searchQuery)) {
        continue;
      }

      const bookElement = makeBookElement(book);
      if (book.isComplete) {
        completeList.append(bookElement);
      } else {
        incompleteList.append(bookElement);
      }
    }
  }

  // Menjalankan aplikasi
  if (isStorageExist()) {
    loadDataFromStorage();
  }
});