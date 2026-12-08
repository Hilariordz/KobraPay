const tailwindConfig = {
  theme: {
    extend: {
      animation: {
        "emerald-wave": "emerald-wave 9s ease-in-out infinite alternate",
        "lime-wave": "lime-wave 6s ease-in-out infinite alternate",
      },
      keyframes: {
        "emerald-wave": {
          from: { transform: "translateY(0) rotate(0deg)" },
          to: { transform: "translateY(-2%) rotate(3deg)" },
        },
        "lime-wave": {
          from: { transform: "translate(0, 0)" },
          to: { transform: "translate(6%, -5%)" },
        },
      },
    },
  },
};

export default tailwindConfig;
