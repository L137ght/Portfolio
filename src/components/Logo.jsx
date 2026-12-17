import React from 'react';
import PortfolioImage from './PortfolioImage';
import logo from '../assets/logo.webp';
import fallback from '/Logo.png';

export default function Logo({ className }) {
  return <PortfolioImage className={className} src={logo} fallback={fallback} alt="Logo" width="600" height="600" />;
}
