import React from 'react';

interface LogoProps {
  className?: string;
  width?: number | string;
  height?: number | string;
}

export default function Logo({ className = '', width = '100%', height = 'auto' }: LogoProps) {
  return (
    <svg 
      viewBox="0 0 200 85" 
      width={width} 
      height={height} 
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Style CSS interne pour charger la police élégante Playfair Display et gérer l'alignement */}
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap');
          .logo-jkm {
            font-family: 'Playfair Display', Georgia, serif;
            font-weight: 700;
            fill: #FFFFFF;
            font-size: 54px;
            letter-spacing: 4px;
            text-anchor: middle;
          }
          .logo-neema {
            font-family: 'Playfair Display', Georgia, serif;
            font-weight: 600;
            fill: #c5a880;
            font-size: 14px;
            letter-spacing: 12px;
            text-anchor: middle;
          }
        `}
      </style>

      {/* Texte principal "JKM" centré */}
      <text x="104" y="50" className="logo-jkm">
        JKM
      </text>

      {/* Texte secondaire "NEEMA" centré et doré */}
      <text x="110" y="74" className="logo-neema">
        NEEMA
      </text>
    </svg>
  );
}