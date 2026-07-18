// Browse courses view with search, filter tabs, level filters, and wishlist toggles
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../firebase/db";
import { Link } from "react-router-dom";
import { Search, Heart, Star, BookOpen, User, GraduationCap } from "lucide-react";

export const CourseBrowser = () => {
  const { currentUser, refreshUser } = useAuth();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");

  const categories = ["All", "Development", "Cloud Services", "Artificial Intelligence", "Design"];

  useEffect(() => {
    dbService.getCourses().then(data => {
      setCourses(data.filter(c => c.approved)); // Only display approved courses
    });
  }, []);

  const handleWishlistToggle = async (courseId, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) return;

    let updatedWishlist = [...(currentUser.wishlist || [])];
    if (updatedWishlist.includes(courseId)) {
      updatedWishlist = updatedWishlist.filter(id => id !== courseId);
    } else {
      updatedWishlist.push(courseId);
    }

    await dbService.updateUser(currentUser.uid, { wishlist: updatedWishlist });
    await refreshUser();
  };

  const filteredCourses = courses.filter((c) => {
    const matchesSearch = 
      c.title.toLowerCase().includes(search.toLowerCase()) || 
      c.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || c.category === category;
    const matchesLevel = level === "All" || c.level === level;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold font-sans tracking-tight text-slate-800 dark:text-white">Discover Courses</h1>
        <p className="text-xs text-slate-400 dark:text-gray-500 mt-1">Browse, filter, and enroll in cloud-based and development courses.</p>
      </div>

      {/* Search and Filters panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Search */}
        <div className="md:col-span-2 relative flex items-center">
          <Search className="absolute left-3.5 h-4.5 w-4.5 text-slate-400 dark:text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by keyword..."
            className="w-full bg-white dark:bg-gray-900 border border-slate-250/20 dark:border-gray-805/40 rounded-xl pl-11 pr-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 text-slate-800 dark:text-gray-150 transition-all"
          />
        </div>

        {/* Level Filter */}
        <div className="relative">
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full bg-white dark:bg-gray-900 border border-slate-250/20 dark:border-gray-805/40 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 text-slate-700 dark:text-gray-300"
          >
            <option value="All">All Skill Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              category === cat
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/10"
                : "bg-white text-slate-500 hover:bg-slate-50 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-850"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Course Cards Grid */}
      {filteredCourses.length === 0 ? (
        <div className="glass-card text-center p-14">
          <GraduationCap className="h-12 w-12 text-slate-300 dark:text-gray-600 mx-auto animate-pulse" />
          <h3 className="mt-4 text-sm font-semibold text-slate-700 dark:text-gray-300">No courses match criteria</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-gray-500">Try adjusting your filters or search keywords.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((c) => {
            const isWishlisted = currentUser?.wishlist?.includes(c.id);
            const isEnrolled = currentUser?.enrolledCourses && currentUser.enrolledCourses[c.id] !== undefined;

            return (
              <div key={c.id} className="glass-card flex flex-col justify-between overflow-hidden group">
                <div className="relative">
                  <img
                    src={c.thumbnailUrl}
                    alt={c.title}
                    className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-103"
                  />
                  {/* Wishlist toggle */}
                  <button
                    onClick={(e) => handleWishlistToggle(c.id, e)}
                    className="absolute top-3 right-3 h-8 w-8 flex items-center justify-center rounded-xl bg-white/90 backdrop-blur-sm dark:bg-gray-900/90 text-rose-500 shadow-md active:scale-95 transition-transform"
                    title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <Heart className={`h-4.5 w-4.5 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>
                  <span className="absolute bottom-3 left-3 text-[10px] font-bold text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {c.category}
                  </span>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-gray-550 font-semibold">
                      <span>{c.level}</span>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span className="text-slate-700 dark:text-gray-300 font-bold">{c.averageRating}</span>
                        <span>({c.ratingsCount})</span>
                      </div>
                    </div>

                    <h3 className="font-bold text-sm text-slate-800 dark:text-white leading-snug line-clamp-2">
                      {c.title}
                    </h3>
                    <p className="text-[11px] text-slate-400 dark:text-gray-500 line-clamp-2 leading-relaxed">
                      {c.shortDescription}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 dark:border-gray-805 pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-slate-400 dark:text-gray-550 font-medium">Instructor</p>
                        <p className="text-[11px] font-semibold text-slate-700 dark:text-gray-300 truncate max-w-[120px]">{c.teacherName}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400 dark:text-gray-550 font-medium">Price</p>
                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">${c.price}</p>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Link
                        to={`/student/courses/${c.id}`}
                        className="flex-1 text-center font-semibold text-[11px] py-2 rounded-xl border border-slate-100 hover:bg-slate-50 dark:border-gray-800 dark:hover:bg-gray-850 transition-colors text-slate-700 dark:text-gray-300"
                      >
                        Syllabus Details
                      </Link>
                      {isEnrolled ? (
                        <Link
                          to={`/student/lessons/${c.id}`}
                          className="flex-1 text-center btn-primary py-2 text-[11px] rounded-xl font-semibold flex items-center justify-center gap-1"
                        >
                          <BookOpen className="h-3 w-3" />
                          <span>Study Now</span>
                        </Link>
                      ) : (
                        <Link
                          to={`/student/courses/${c.id}`}
                          className="flex-1 text-center bg-indigo-650 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-2 text-[11px] rounded-xl shadow-md transition-all active:scale-98"
                        >
                          Enroll Now
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
