import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import MovieCard from "./MovieCard";
import SkeletonCard from "./SkeletonCard";

const TMDB_TOKEN = import.meta.env.VITE_TMDB_TOKEN;

const CardList = ({ title, category }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const options = {
    method: "GET",
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${TMDB_TOKEN}`,
    },
  };

  useEffect(() => {
    fetch(`https://api.themoviedb.org/3/movie/${category}?language=en-US&page=1`, options)
      .then((res) => res.json())
      .then((res) => { setData(res.results || []); setLoading(false); })
      .catch((err) => { console.error(err); setLoading(false); });
  }, [category]);

  return (
    <div style={{ marginTop: "40px", color: "var(--text-primary)" }}>
      <h2 style={{
        fontSize: "18px", fontWeight: 700,
        color: "var(--text-primary)",
        marginBottom: "16px", paddingLeft: "4px",
        borderLeft: "3px solid var(--cw-accent)",
        paddingLeft: "12px"
      }}>
        {title}
      </h2>

      {loading ? (
        <div style={{ display: "flex", gap: "12px", overflow: "hidden" }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ minWidth: "200px" }}>
              <SkeletonCard />
            </div>
          ))}
        </div>
      ) : (
        <Swiper
          slidesPerView={"auto"}
          spaceBetween={12}
          freeMode={true}
          grabCursor={true}
          modules={[FreeMode]}
          className="mySwiper fade-in"
        >
          {data.map((item) => (
            <SwiperSlide key={item.id} style={{ maxWidth: "200px" }}>
              <MovieCard movie={item} />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </div>
  );
};

export default CardList;
