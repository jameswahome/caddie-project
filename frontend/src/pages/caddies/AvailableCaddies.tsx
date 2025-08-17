import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Search, Filter } from "lucide-react";
import type { CaddieInterface, FilterOptions } from "../../types";
import { StarRating } from "../../components/ui/StarRating";
import axios from "axios";
import { debounce } from "../../helpers/debounce";
import { removeNullValues } from "../../helpers/removeNullValues";

const caddiesUrl = "http://localhost:4000/caddies";

export const AvailableCaddies: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<FilterOptions>({
    rating: 0,
    gender: "",
    priceRange: [0, 2000],
    // availability: true,
  });
  const [sortBy, setSortBy] = useState<"rating" | "price" | "experience">(
    "rating"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [caddies, setCaddies] = useState<CaddieInterface[]>([]);

  useEffect(() => {
    const fetchCaddies = async () => {
      try {
        const response = await axios.get(caddiesUrl, {
          withCredentials: true,
        });
        setCaddies(response.data.data);
      } catch (error) {
        console.error("Error fetching caddies:", error);
      }
    };
    fetchCaddies();
  }, []);

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      rating: 0,
      gender: "",
      priceRange: [0, 200],
      // availability: true,
    });
    setSearchTerm("");
  };

  const debouncedSearch = useCallback(
    debounce(async (term: string, filters: FilterOptions) => {
      try {
        const selectedFilters = removeNullValues(filters);
        const response = await axios.get(caddiesUrl, {
          params: {
            searchTerm: term,
            ...selectedFilters,
          },
          withCredentials: true,
        });
        setCaddies(response.data.data);
      } catch (error) {
        console.error("Error fetching caddies:", error);
      }
    }, 500),
    []
  );

  useEffect(() => {
    debouncedSearch(searchTerm, filters);
  }, [searchTerm, filters, debouncedSearch]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel?.();
    };
  }, [debouncedSearch]);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text-dark mb-2">
          Available Caddies
        </h1>
        <p className="text-gray-600">
          Find the perfect caddie for your next round. All caddies are verified
          professionals.
        </p>
      </div>

      {/* Search and Filter Bar */}
      <div className="card mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name or specialty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
            />
          </div>

          {/* Sort */}
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "rating" | "price" | "experience")
              }
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green"
            >
              <option value="rating">Sort by Rating</option>
              <option value="price">Sort by Price</option>
              <option value="experience">Sort by Experience</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              {sortOrder === "asc" ? "↑" : "↓"}
            </button>
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-outline flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200 flex flex-col md:flex-row gap-4 items-center">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-center">
              {/* Rating Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Rating
                </label>
                <select
                  value={filters.rating}
                  onChange={(e) =>
                    handleFilterChange("rating", Number(e.target.value))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value={0}>Any Rating</option>
                  <option value={4.5}>4.5+ Stars</option>
                  <option value={4.0}>4.0+ Stars</option>
                  <option value={3.5}>3.5+ Stars</option>
                </select>
              </div>

              {/* Gender Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  value={filters.gender}
                  onChange={(e) => handleFilterChange("gender", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Any Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Range
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.priceRange![0]}
                    onChange={(e) =>
                      handleFilterChange("priceRange", [
                        Number(e.target.value),
                        filters.priceRange![1],
                      ])
                    }
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                  <span>-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.priceRange![1]}
                    onChange={(e) =>
                      handleFilterChange("priceRange", [
                        filters.priceRange![0],
                        Number(e.target.value),
                      ])
                    }
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>

              {/* Availability */}
              {/* <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Availability
                </label>
                <select
                  value={filters.availability ? "true" : "false"}
                  onChange={(e) =>
                    handleFilterChange(
                      "availability",
                      e.target.value === "true"
                    )
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="true">Available Now</option>
                  <option value="false">Show All</option>
                </select>
              </div> */}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={clearFilters}
                className="border border-gray-300 px-4 py-2 rounded-lg"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results Summary */}
      <div className="mb-6">
        <p className="text-gray-600">
          Showing {caddies.length} of {caddies.length} caddies
        </p>
      </div>

      {/* Caddies Grid */}
      {caddies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {caddies.map((caddie) => (
            <div
              key={caddie._id}
              className="card hover:shadow-lg transition-shadow p-2 border border-gray-400 rounded-xl"
            >
              {/* Caddie Image */}
              <div className="relative mb-4">
                <img
                  src={
                    caddie.userId.profileImage ||
                    `https://ui-avatars.com/api/?name=${caddie.userId.name}&background=2E7D32&color=fff&size=300`
                  }
                  alt={`${caddie.userId.name}`}
                  className="w-full h-48 object-cover rounded-lg"
                />
                {/* <div className="absolute top-3 right-3">
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      caddie.availability
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {caddie.availability ? "Available" : "Busy"}
                  </span>
                </div> */}
              </div>

              {/* Caddie Info */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-xl font-semibold text-text-dark">
                    {caddie.userId.name}
                  </h3>
                  {/* <p className="text-gray-600">
                    {caddie.userId.experience} years experience
                  </p> */}
                </div>

                {/* Rating */}
                <div className="flex items-center justify-between">
                  <StarRating rating={caddie.rating} size="sm" />
                  <span className="text-sm text-gray-600">
                    ({caddie.reviewCount} reviews)
                  </span>
                </div>

                {/* Price */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    {/* <DollarSign className="w-4 h-4 text-primary-green" /> */}
                    <span className="text-lg font-semibold text-primary-green">
                      KES {caddie.price}
                    </span>
                    <span className="text-gray-600">/round</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {caddie.bookingCount} bookings
                  </span>
                </div>

                {/* Specialties */}
                <div>
                  <div className="flex flex-wrap gap-1">
                    {caddie.characterIds.slice(0, 2).map((character, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-accent-green text-text-dark rounded-full text-xs font-medium"
                      >
                        {character.name}
                      </span>
                    ))}
                    {caddie.characterIds.length > 2 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                        +{caddie.characterIds.length - 2} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Bio Preview */}
                {caddie.bio && (
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {caddie.bio}
                  </p>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Link
                    to={`/caddies/${caddie._id}`}
                    className=" flex-1 text-center"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No caddies found
          </h3>
          <p className="text-gray-600 mb-4">
            Try adjusting your search criteria or filters to find more caddies.
          </p>
          <button onClick={clearFilters} className="btn-primary">
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};
