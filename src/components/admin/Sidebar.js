import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FaUsers,
  FaListAlt,
  FaSignOutAlt,
  FaHome,
  FaBars,
  FaUsersCog,
  FaCreditCard,
  FaDollarSign,
  FaNewspaper,
  FaFolder,
  FaCalendarCheck,
  FaReceipt,
} from "react-icons/fa";

const Sidebar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/sign-in");
  };

  // Active link style
  const activeLinkClass = "bg-gray-700 text-white";
  const normalLinkClass = "text-gray-300 hover:bg-gray-700 hover:text-white";

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-blue-600 text-white"
        onClick={() => setIsOpen(!isOpen)}
      >
        <FaBars size={20} />
      </button>

      {/* Sidebar */}
      <div
        className={`${isOpen ? "translate-x-0" : "-translate-x-full"} 
        md:translate-x-0 transform transition-transform duration-200 ease-in-out
        fixed md:static inset-y-0 left-0 w-56 bg-gray-800 text-white z-40 flex flex-col`}
      >
        <div className="flex-1 p-4 overflow-y-auto">
          <h2 className="text-xl font-bold mb-8 pt-4 px-2">Admin Panel</h2>

          <nav>
            <ul className="space-y-2">
              <li>
                <NavLink
                  to="/admin/"
                  end
                  className={({ isActive }) =>
                    `flex items-center p-3 rounded-lg transition-colors ${
                      isActive ? activeLinkClass : normalLinkClass
                    }`
                  }
                  onClick={() => setIsOpen(false)}
                >
                  <FaHome className="mr-3" /> Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/users"
                  className={({ isActive }) =>
                    `flex items-center p-3 rounded-lg transition-colors ${
                      isActive ? activeLinkClass : normalLinkClass
                    }`
                  }
                  onClick={() => setIsOpen(false)}
                >
                  <FaUsersCog className="mr-3" /> Users
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/plans"
                  className={({ isActive }) =>
                    `flex items-center p-3 rounded-lg transition-colors ${
                      isActive ? activeLinkClass : normalLinkClass
                    }`
                  }
                  onClick={() => setIsOpen(false)}
                >
                  <FaDollarSign className="mr-3" /> Plans
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/blogs"
                  className={({ isActive }) =>
                    `flex items-center p-3 rounded-lg transition-colors ${
                      isActive ? activeLinkClass : normalLinkClass
                    }`
                  }
                  onClick={() => setIsOpen(false)}
                >
                  <FaNewspaper className="mr-3" /> Blogs
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/Categories"
                  className={({ isActive }) =>
                    `flex items-center p-3 rounded-lg transition-colors ${
                      isActive ? activeLinkClass : normalLinkClass
                    }`
                  }
                  onClick={() => setIsOpen(false)}
                >
                  <FaFolder className="mr-3" /> Blog Categories
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/bookings"
                  className={({ isActive }) =>
                    `flex items-center p-3 rounded-lg transition-colors ${
                      isActive ? activeLinkClass : normalLinkClass
                    }`
                  }
                  onClick={() => setIsOpen(false)}
                >
                  <FaCalendarCheck className="mr-3" /> Bookings
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/subscriptions"
                  className={({ isActive }) =>
                    `flex items-center p-3 rounded-lg transition-colors ${
                      isActive ? activeLinkClass : normalLinkClass
                    }`
                  }
                  onClick={() => setIsOpen(false)}
                >
                  <FaReceipt className="mr-3" /> Subscriptions
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/payments"
                  className={({ isActive }) =>
                    `flex items-center p-3 rounded-lg transition-colors ${
                      isActive ? activeLinkClass : normalLinkClass
                    }`
                  }
                  onClick={() => setIsOpen(false)}
                >
                  <FaCreditCard className="mr-3" /> Payment Methods
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>

        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center p-3 rounded-lg bg-red-600 hover:bg-red-700 transition-colors"
          >
            <FaSignOutAlt className="mr-3" /> Logout
          </button>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;
