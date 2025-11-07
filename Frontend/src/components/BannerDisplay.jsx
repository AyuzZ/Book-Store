import React, { useState, useEffect } from "react";
import BannerService from "@/services/BannerService";

const BannerDisplay = ({
  onlyNewReleases = false,
  autoplaySpeed = 5000,
  className = "",
  maxHeight = 400,
}) => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Fetch banners on component mount
  useEffect(() => {
    const fetchBanners = async () => {
      setLoading(true);
      try {
        let response;
        if (onlyNewReleases) {
          response = await BannerService.getNewlyReleasedBanners();
        } else {
          response = await BannerService.getActiveBanners();
        }

        if (response && response.data) {
          setBanners(response.data);
        }
        setLoading(false);
      } catch (err) {
        console.error("Error fetching banners:", err);
        setError("Failed to load banners");
        setLoading(false);
      }
    };

    fetchBanners();
  }, [onlyNewReleases]);

  // Set up autoplay
  useEffect(() => {
    let interval;
    if (isAutoPlaying && banners.length > 1) {
      interval = setInterval(() => {
        setActiveIndex((prevIndex) => (prevIndex + 1) % banners.length);
      }, autoplaySpeed);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying, banners.length, autoplaySpeed]);

  // Handle navigation between banners
  const goToNext = () => {
    setActiveIndex((prevIndex) => (prevIndex + 1) % banners.length);
  };

  const goToPrev = () => {
    setActiveIndex((prevIndex) => (prevIndex - 1 + banners.length) % banners.length);
  };

  const goToIndex = (index) => {
    setActiveIndex(index);
  };

  // Pause autoplay on hover
  const handleMouseEnter = () => {
    setIsAutoPlaying(false);
  };

  const handleMouseLeave = () => {
    setIsAutoPlaying(true);
  };

  // If no banners or loading
  if (loading) {
    return (
      <div
        className={`flex justify-center items-center bg-gray-100 rounded-lg ${className}`}
        style={{ height: `${maxHeight}px` }}
      >
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`flex justify-center items-center bg-gray-100 rounded-lg ${className}`}
        style={{ height: `${maxHeight}px` }}
      >
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (banners.length === 0) {
    return (
      <div
        className={`flex justify-center items-center bg-gray-100 rounded-lg ${className}`}
        style={{ height: `${maxHeight}px` }}
      >
        <p className="text-gray-500">
          {onlyNewReleases ? "No new release banners available" : "No active banners available"}
        </p>
      </div>
    );
  }

  // Single banner display (no carousel needed)
  if (banners.length === 1) {
    return (
      <div
        className={`relative bg-gradient-to-r from-blue-900 to-blue-700 text-white rounded-lg shadow-lg overflow-hidden ${className}`}
        style={{ maxHeight: `${maxHeight}px` }}
      >
        <div className="container mx-auto px-6 py-12 flex flex-col items-start justify-center h-full">
          <h2 className="text-3xl md:text-4xl font-bold mb-2">{banners[0].bannerTitle}</h2>
          <p className="text-lg md:text-xl mb-6 md:w-2/3">{banners[0].bannerDescription}</p>
          {onlyNewReleases && (
            <button className="bg-white text-blue-800 hover:bg-blue-100 font-bold py-2 px-6 rounded-full transition-colors">
              View Details
            </button>
          )}
        </div>
      </div>
    );
  }

  // Multiple banners - carousel display
  return (
    <div
      className={`relative bg-gray-100 rounded-lg shadow-lg overflow-hidden ${className}`}
      style={{ height: `${maxHeight}px` }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Banners */}
      <div className="h-full relative overflow-hidden">
        {banners.map((banner, index) => (
          <div
            key={banner.bannerId}
            className={`absolute top-0 left-0 w-full h-full transition-opacity duration-500 bg-gradient-to-r from-blue-900 to-blue-700 ${
              index === activeIndex ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <div className="container mx-auto px-6 py-12 flex flex-col items-start justify-center h-full text-white">
              <h2 className="text-3xl md:text-4xl font-bold mb-2">{banner.bannerTitle}</h2>
              <p className="text-lg md:text-xl mb-6 md:w-2/3">{banner.bannerDescription}</p>
              {onlyNewReleases && (
                <button className="bg-white text-blue-800 hover:bg-blue-100 font-bold py-2 px-6 rounded-full transition-colors">
                  View Details
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Navigation arrows */}
      <button
        onClick={goToPrev}
        className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 focus:outline-none"
        aria-label="Previous banner"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          className="h-6 w-6"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={goToNext}
        className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 focus:outline-none"
        aria-label="Next banner"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          className="h-6 w-6"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Indicator dots */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => goToIndex(index)}
            className={`w-3 h-3 rounded-full focus:outline-none transition-colors ${
              index === activeIndex ? "bg-white" : "bg-white bg-opacity-50"
            }`}
            aria-label={`Go to banner ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default BannerDisplay;
