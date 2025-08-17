import React, { useState, useEffect } from "react";
import type { CaddieInterface, CharacterInterface } from "../../types";
import axios from "axios";
import Swal from "sweetalert2";

const CaddieManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<
    "name" | "rating" | "experience" | "price"
  >("name");
  const [showAddForm, setShowAddForm] = useState(false);
  const [caddies, setCaddies] = useState<CaddieInterface[]>([]);
  const [specialties, setSpecialties] = useState<CharacterInterface[]>([]);

  useEffect(() => {
    const fetchCaddies = async () => {
      try {
        const response = await axios.get("http://localhost:4000/caddies", {
          withCredentials: true,
        });
        setCaddies(response.data.data);
      } catch (error) {}
    };
    fetchCaddies();
  }, []);

  const [newCaddie, setNewCaddie] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    pricePerRound: "",
    experience: "",
    specialties: [] as string[],
    profileImage: "",
    gender: "Male",
    yearOfBirth: "1990",
    password: "",
    confirmPassword: "",
  });

  const handleAddCaddie = async (e: React.FormEvent) => {
    e.preventDefault();

    const newCaddieData = {
      name: newCaddie.name,
      email: newCaddie.email,
      phone: newCaddie.phone,
      gender: newCaddie.gender,
      yearOfBirth: newCaddie.yearOfBirth,
      role: "caddie",
      profileImage:
        newCaddie.profileImage ||
        `https://ui-avatars.com/api/?name=${newCaddie.name}&background=2E7D32&color=fff`,
      bio: newCaddie.bio,
      price: parseInt(newCaddie.pricePerRound),

      characterIds: newCaddie.specialties,
      password: newCaddie.password,
      confirmPassword: newCaddie.confirmPassword,
    };

    try {
      const response = await axios.post(
        "http://localhost:4000/users",
        newCaddieData,
        {
          withCredentials: true,
        }
      );
      setCaddies([...caddies, response.data.data]);
      setShowAddForm(false);
      setNewCaddie({
        name: "",
        email: "",
        phone: "",
        bio: "",
        pricePerRound: "",
        experience: "",
        specialties: [],
        profileImage: "",
        gender: "Male",
        yearOfBirth: "1990",
        password: "",
        confirmPassword: "",
      });
      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Caddie added successfully.",
      });
      window.location.reload();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to add caddie. Please try again.",
      });
    }
  };

  const handleSpecialtyChange = (specialty: string, checked: boolean) => {
    if (checked) {
      setNewCaddie((prev) => ({
        ...prev,
        specialties: [...prev.specialties, specialty],
      }));
    } else {
      setNewCaddie((prev) => ({
        ...prev,
        specialties: prev.specialties.filter((s) => s !== specialty),
      }));
    }
  };

  const fetchSpecialties = async () => {
    try {
      const response = await axios.get("http://localhost:4000/characters", {
        withCredentials: true,
      });
      setSpecialties(response.data.data);
    } catch (error) {}
  };
  const openModal = () => {
    setShowAddForm(true);
    fetchSpecialties();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-green-text mb-2">
            Caddie Management
          </h1>
          <p className="text-gray-600">
            View and manage all registered caddies
          </p>
        </div>
        <button
          onClick={openModal}
          className="bg-[#2E7D32] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#2E7D32]/80 transition-all"
        >
          Add Caddie
        </button>
      </div>

      {/* Add Caddie Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-all duration-300 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-[#2E7D32]">
                  Add Caddie
                </h2>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleAddCaddie} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-2 font-medium text-[#2E7D32]">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newCaddie.name}
                      onChange={(e) =>
                        setNewCaddie((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-medium text-green-text">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={newCaddie.email}
                      onChange={(e) =>
                        setNewCaddie((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-2 font-medium text-green-text">
                      Phone
                    </label>
                    <input
                      type="tel"
                      required
                      value={newCaddie.phone}
                      onChange={(e) =>
                        setNewCaddie((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-medium text-green-text">
                      Price per Round (KES)
                    </label>
                    <input
                      type="number"
                      required
                      min="50"
                      max="10000"
                      value={newCaddie.pricePerRound}
                      onChange={(e) =>
                        setNewCaddie((prev) => ({
                          ...prev,
                          pricePerRound: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-2 font-medium text-green-text">
                      Gender
                    </label>
                    <select
                      value={newCaddie.gender}
                      onChange={(e) =>
                        setNewCaddie((prev) => ({
                          ...prev,
                          gender: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-2 font-medium text-green-text">
                      Year of Birth
                    </label>
                    <input
                      type="number"
                      required
                      min="1900"
                      max="2100"
                      value={newCaddie.yearOfBirth}
                      onChange={(e) =>
                        setNewCaddie((prev) => ({
                          ...prev,
                          yearOfBirth: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-2 font-medium text-green-text">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newCaddie.password}
                      onChange={(e) =>
                        setNewCaddie((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-medium text-green-text">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newCaddie.confirmPassword}
                      onChange={(e) =>
                        setNewCaddie((prev) => ({
                          ...prev,
                          confirmPassword: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-2 font-medium text-green-text">
                    Bio
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={newCaddie.bio}
                    onChange={(e) =>
                      setNewCaddie((prev) => ({ ...prev, bio: e.target.value }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
                    placeholder="Brief description of experience and expertise..."
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium text-green-text">
                    Profile Image URL (optional)
                  </label>
                  <input
                    type="url"
                    value={newCaddie.profileImage}
                    onChange={(e) =>
                      setNewCaddie((prev) => ({
                        ...prev,
                        profileImage: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium text-green-text">
                    Specialties
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {specialties.map((specialty) => (
                      <label key={specialty._id} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={newCaddie.specialties.includes(
                            specialty._id
                          )}
                          onChange={(e) =>
                            handleSpecialtyChange(
                              specialty._id,
                              e.target.checked
                            )
                          }
                          className="mr-2 text-green-primary focus:ring-green-primary"
                        />
                        <span className="text-sm capitalize">
                          {specialty.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="bg-[#2E7D32] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#2E7D32]/80 transition-all"
                  >
                    Add Caddie
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="bg-transparent text-[#2E7D32] border-2 border-[#2E7D32] px-4 py-2 rounded-lg font-medium hover:bg-[#2E7D32]/80 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filter Controls */}
      <div className="bg-white rounded-xl p-6 shadow-lg mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label
              htmlFor="search"
              className="block mb-2 font-medium text-green-text"
            >
              Search Caddies
            </label>
            <input
              id="search"
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
            />
          </div>
          <div className="md:w-48">
            <label
              htmlFor="sort"
              className="block mb-2 font-medium text-green-text"
            >
              Sort By
            </label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "name" | "rating" | "experience" | "price"
                )
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-primary focus:border-transparent"
            >
              <option value="name">Name</option>
              <option value="rating">Rating</option>
              <option value="experience">Experience</option>
              <option value="price">Price</option>
            </select>
          </div>
        </div>
      </div>

      {/* Caddies Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-green-text mb-2">
            Total Caddies
          </h3>
          <p className="text-3xl font-bold text-green-primary">
            {caddies?.length}
          </p>
        </div>
      </div>

      {/* Caddies List */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-green-text">
            Caddies ({caddies?.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Caddie
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating
                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {caddies?.map((caddie) => (
                <tr
                  key={caddie._id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-12 w-12">
                        <img
                          className="h-12 w-12 rounded-full object-cover"
                          src={caddie.userId.profileImage}
                          alt={`${caddie.userId.name}`}
                        />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {caddie.userId.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {caddie.bookingCount} bookings
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {caddie.userId.email}
                    </div>
                    <div className="text-sm text-gray-500">
                      {caddie.userId.phone}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-yellow-400 mr-1">★</span>
                      <span className="text-sm font-medium">
                        {caddie.rating}
                      </span>
                      <span className="text-sm text-gray-500 ml-1">
                        ({caddie.reviewCount})
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${caddie.price}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${"bg-green-100 text-green-800"}`}
                    >
                      Available
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {caddies.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">
              No caddies found matching your search.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaddieManagement;
