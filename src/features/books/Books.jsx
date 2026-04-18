import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { Search, Plus, BookUp, ChevronLeft, ChevronRight, Pencil, Trash2, X } from 'lucide-react';

const LIMIT = 8;

export default function Books() {
  const [books, setBooks]       = useState([]);
  const [total, setTotal]       = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage]         = useState(1);
  const [search, setSearch]     = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading]   = useState(false);

  const [addModal, setAddModal]   = useState(false);
  const [editModal, setEditModal] = useState(null); // holds book being edited

  const { user } = useAuth();
  const addForm  = useForm();
  const editForm = useForm();

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/books', { params: { search: debouncedSearch, page, limit: LIMIT } });
      setBooks(data.data);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  // ── Add ──────────────────────────────────────
  const handleAdd = async (data) => {
    try {
      data.totalCopies = Number(data.totalCopies);
      data.availableCopies = data.totalCopies;
      await api.post('/books', data);
      setAddModal(false);
      addForm.reset();
      fetchBooks();
    } catch (err) { alert(err.response?.data?.error || 'Failed to add book'); }
  };

  // ── Edit ─────────────────────────────────────
  const openEdit = (book) => {
    setEditModal(book);
    editForm.reset({
      title:          book.title,
      author:         book.author,
      isbn:           book.isbn,
      totalCopies:    book.totalCopies,
      availableCopies: book.availableCopies,
    });
  };

  const handleEdit = async (data) => {
    try {
      data.totalCopies    = Number(data.totalCopies);
      data.availableCopies = Number(data.availableCopies);
      await api.put(`/books/${editModal._id}`, data);
      setEditModal(null);
      fetchBooks();
    } catch (err) { alert(err.response?.data?.error || 'Failed to update book'); }
  };

  // ── Delete ───────────────────────────────────
  const handleDelete = async (id) => {
    if (!confirm('Delete this book permanently?')) return;
    await api.delete(`/books/${id}`);
    fetchBooks();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Library Collection</h1>
          {!loading && <p className="text-sm text-gray-400 mt-1">{total} book{total !== 1 ? 's' : ''} found</p>}
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              id="book-search"
              placeholder="Search by title or author…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-10"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-3 text-gray-400 hover:text-gray-700">
                <X size={16} />
              </button>
            )}
          </div>

          {user.role === 'librarian' && (
            <button id="btn-add-book" onClick={() => setAddModal(true)} className="btn flex flex-shrink-0 items-center gap-2">
              <Plus size={18} /> Add Book
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: LIMIT }).map((_, i) => (
            <div key={i} className="card animate-pulse h-52 bg-gray-100" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-xl border border-dashed border-gray-300">
          <BookUp className="mx-auto text-gray-300 mb-3" size={48} />
          <p className="text-xl font-semibold text-gray-400">No books match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {books.map(b => (
            <div
              key={b._id}
              className="card flex flex-col justify-between hover:-translate-y-1 transition-all duration-300 hover:shadow-lg border-2 border-transparent hover:border-blue-100"
            >
              <div>
                <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                  <BookUp size={20} />
                </div>
                <h3 className="font-bold text-lg text-gray-900 leading-tight">{b.title}</h3>
                <p className="text-sm font-medium text-gray-500 mt-1">{b.author}</p>
                <div className="mt-3 text-xs bg-gray-100 inline-block px-2 py-1 rounded font-mono text-gray-600">
                  ISBN: {b.isbn}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t flex justify-between items-center">
                <span className={`text-sm font-bold ${b.availableCopies > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {b.availableCopies} available <span className="font-normal text-gray-400">/ {b.totalCopies}</span>
                </span>

                {user.role === 'librarian' && (
                  <div className="flex gap-3 items-center">
                    <button
                      id={`btn-edit-${b._id}`}
                      onClick={() => openEdit(b)}
                      className="text-blue-500 hover:text-blue-700 transition-colors"
                      title="Edit book"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      id={`btn-delete-${b._id}`}
                      onClick={() => handleDelete(b._id)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                      title="Delete book"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            id="btn-prev-page"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={18} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
            <button
              key={n}
              id={`btn-page-${n}`}
              onClick={() => setPage(n)}
              className={`w-9 h-9 rounded-lg text-sm font-semibold border transition-colors ${
                n === page
                  ? 'bg-blue-600 text-white border-blue-600 shadow'
                  : 'border-gray-200 hover:bg-gray-100 text-gray-600'
              }`}
            >
              {n}
            </button>
          ))}

          <button
            id="btn-next-page"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* ── Add Modal ─────────────────────────────── */}
      {addModal && (
        <Modal title="Add New Title" onClose={() => { setAddModal(false); addForm.reset(); }}>
          <form onSubmit={addForm.handleSubmit(handleAdd)} className="space-y-4">
            <Field label="Title">
              <input {...addForm.register('title', { required: true })} className="input" placeholder="e.g. Clean Code" />
            </Field>
            <Field label="Author">
              <input {...addForm.register('author', { required: true })} className="input" placeholder="e.g. Robert C. Martin" />
            </Field>
            <Field label="ISBN">
              <input {...addForm.register('isbn', { required: true })} className="input" placeholder="978-0-13-468599-1" />
            </Field>
            <Field label="Total Copies">
              <input type="number" min="1" {...addForm.register('totalCopies', { required: true, min: 1 })} className="input" />
            </Field>
            <button id="btn-save-book" className="btn w-full mt-2 py-3 text-base font-semibold">Save to Inventory</button>
          </form>
        </Modal>
      )}

      {/* ── Edit Modal ────────────────────────────── */}
      {editModal && (
        <Modal title={`Edit — ${editModal.title}`} onClose={() => setEditModal(null)}>
          <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
            <Field label="Title">
              <input {...editForm.register('title', { required: true })} className="input" />
            </Field>
            <Field label="Author">
              <input {...editForm.register('author', { required: true })} className="input" />
            </Field>
            <Field label="ISBN">
              <input {...editForm.register('isbn', { required: true })} className="input" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Total Copies">
                <input type="number" min="1" {...editForm.register('totalCopies', { required: true, min: 1 })} className="input" />
              </Field>
              <Field label="Available Copies">
                <input type="number" min="0" {...editForm.register('availableCopies', { required: true, min: 0 })} className="input" />
              </Field>
            </div>
            <button id="btn-update-book" className="btn w-full mt-2 py-3 text-base font-semibold">Update Book</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ── Shared helpers ────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-md relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black transition-colors">
          <X size={20} />
        </button>
        <h2 className="text-2xl font-bold mb-6 text-gray-800">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
