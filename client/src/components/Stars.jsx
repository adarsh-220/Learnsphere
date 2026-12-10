import { FaStar, FaRegStar } from "react-icons/fa";

// Shows 5 stars. If onChange is given, the stars become clickable.
function Stars({ value = 0, onChange, size = 18 }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(value);
        const Icon = filled ? FaStar : FaRegStar;
        return (
          <Icon
            key={n}
            size={size}
            className={`star ${filled ? "on" : ""} ${onChange ? "clickable" : ""}`}
            onClick={onChange ? () => onChange(n) : undefined}
          />
        );
      })}
    </span>
  );
}

export default Stars;