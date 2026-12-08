import React from "react";
import {
  FaSearch,
  FaCode,
  FaShieldAlt,
  FaStar,
  FaChartLine,
} from "react-icons/fa";

const OwnersSection = () => {
  const owners = [
    {
      id: 1,
      name: "Alex Chen",
      role: "SEO Specialist",
      description:
        "Drives organic growth through search optimization strategies.",
      image:
        "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      icon: <FaSearch className="text-[#6c63ff]" />,
    },
    {
      id: 2,
      name: "Sarah Johnson",
      role: "Lead Developer",
      description: "Architects digital experiences with technical excellence.",
      image:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      icon: <FaCode className="text-[#ff6584]" />,
      featured: true,
    },
    {
      id: 3,
      name: "Michael Rodriguez",
      role: "Security & Operations",
      description: "Ensures reliability and security across all assets.",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      icon: <FaShieldAlt className="text-[#20c997]" />,
    },
  ];

  return (
    <div className="bg-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-block bg-[#6c63ff] text-white px-4 py-1 rounded-full text-sm font-medium mb-4">
            Our Team
          </span>
          <h2 className="text-3xl font-bold text-[#2d3748] mb-4">
            Meet Our Leadership
          </h2>
          <p className="text-[#4a5568] max-w-2xl mx-auto">
            The professionals driving innovation in our organization.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {owners.map((owner) => (
            <div
              key={owner.id}
              className={`bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-shadow ${
                owner.featured ? "ring-2 ring-[#ff6584]" : ""
              }`}
            >
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden mr-4 border-2 border-gray-100">
                    <img
                      src={owner.image}
                      alt={owner.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#2d3748]">
                      {owner.name}
                      {owner.featured && (
                        <FaStar className="inline-block ml-2 text-[#ff6584]" />
                      )}
                    </h3>
                    <div className="flex items-center text-sm text-[#6c63ff]">
                      {owner.icon}
                      <span className="ml-2">{owner.role}</span>
                    </div>
                  </div>
                </div>

                <p className="text-[#4a5568] text-sm mb-6">
                  {owner.description}
                </p>

                <button className="w-full py-2 px-4 bg-[#f7fafc] hover:bg-[#e2e8f0] text-[#2d3748] rounded-md text-sm font-medium transition-colors">
                  Contact
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              value: "300%",
              label: "ROI Improvement",
              icon: <FaChartLine className="text-[#ff6584]" />,
            },
            {
              value: "24/7",
              label: "System Uptime",
              icon: <FaCode className="text-[#6c63ff]" />,
            },
            {
              value: "100%",
              label: "Security Audit",
              icon: <FaShieldAlt className="text-[#20c997]" />,
            },
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-lg border border-gray-200"
            >
              <div className="flex items-center">
                <div className="mr-4 p-3 bg-[#f7fafc] rounded-full">
                  {stat.icon}
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#2d3748]">
                    {stat.value}
                  </div>
                  <div className="text-sm text-[#4a5568]">{stat.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OwnersSection;
