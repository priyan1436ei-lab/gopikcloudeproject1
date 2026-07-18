// Wishlist courses tracker for students
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../firebase/db";
import { Link } from "react-router-dom";
import { Bookmark, Star, ArrowRight, Heart } from "lucide-react";

export const WishlistList = () => {
  const { currentUser, refreshUser } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const all = await dbService.getCourses();
    setCourses(all.filter(c => c.approved));
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRemoveWishlist = async (courseId, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) return;

    const updated = (currentUser.wishlist || []).filter(id => id !== courseId);
    await dbService.updateUser(currentUser.uid, { wishlist: updated });
    await refreshUser();
  };

  const wishlistCourses = courses.filter(c => currentUser?.wishlist?.includes(c.id));

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold font-sans tracking-tight">My Wishlist</h1>
        <p className="text-xs text-slate-400 dark:text-gray-550 mt-1">Keep track of courses you're interested in taking in the future.</p>
      </div>

      {wishlistCourses.length === 0 ? (
        <div className="glass-card text-center p-14 max-w-xl mx-auto mt-8">
          <Bookmark className="h-12 w-12 text-slate-300 dark:text-gray-600 mx-auto" />
          <h3 className="mt-4 text-sm font-semibold text-slate-700 dark:text-gray-300">Your wishlist is empty</h3>
          <p className="mt-1 text-xs text-slate-550 dark:text-gray-500">Add courses to your wishlist by clicking the heart icon on course cards.</p>
          <Link to="/student/courses" className="btn-primary mt-6 inline-block text-xs">Browse Course Browser</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistCourses.map((c) => (
            <div key={c.id} className="glass-card flex flex-col justify-between overflow-hidden group">
              <div className="relative">
                <img src={c.thumbnailUrl} alt={c.title} className="h-40 w-full object-cover" />
                <button
                  onClick={(e) => handleRemoveWishlist(c.id, e)}
                  className="absolute top-3 right-3 h-8 w-8 flex items-center justify-center rounded-xl bg-white/90 backdrop-blur-sm dark:bg-gray-900/90 text-rose-500 shadow-md active:scale-95 transition-transform animate-pulse"
                  title="Remove from wishlist"
                >
                  <Heart className="h-4.5 w-4.5 fill-current" />
                </button>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-bold text-indigo-650 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400 px-2 py-0.5 rounded uppercase tracking-wider">{c.category}</span>
                  <h3 className="mt-2 font-bold text-sm text-slate-800 dark:text-white leading-snug line-clamp-2">{c.title}</h3>
                  <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400 dark:text-gray-500 font-semibold">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <span className="text-slate-700 dark:text-gray-300 font-bold">{c.averageRating}</span>
                    <span>({c.ratingsCount})</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-50 dark:border-gray-855 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-450">${c.price}</span>
                  <Link
                    to={`/student/courses/${c.id}`}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                  >
                    <span>Details</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
