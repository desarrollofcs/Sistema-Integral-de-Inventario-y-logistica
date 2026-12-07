/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Building2,
  Boxes,
  FileText,
  CheckCircle2,
  Truck,
  PackageCheck,
  Activity,
  AlertTriangle,
  RotateCcw,
  Wrench,
  BarChart3,
  Settings,
  HelpCircle,
  Home,
  LucideProps,
} from 'lucide-react';

interface IconRendererProps extends LucideProps {
  name: string;
}

export const IconRenderer: React.FC<IconRendererProps> = ({ name, ...props }) => {
  switch (name) {
    case 'Home':
      return <Home {...props} />;
    case 'LayoutDashboard':
      return <LayoutDashboard {...props} />;
    case 'BookOpen':
      return <BookOpen {...props} />;
    case 'Building2':
      return <Building2 {...props} />;
    case 'Boxes':
      return <Boxes {...props} />;
    case 'FileText':
      return <FileText {...props} />;
    case 'CheckCircle2':
      return <CheckCircle2 {...props} />;
    case 'Truck':
      return <Truck {...props} />;
    case 'PackageCheck':
      return <PackageCheck {...props} />;
    case 'Activity':
      return <Activity {...props} />;
    case 'AlertTriangle':
      return <AlertTriangle {...props} />;
    case 'RotateCcw':
      return <RotateCcw {...props} />;
    case 'Wrench':
      return <Wrench {...props} />;
    case 'BarChart3':
      return <BarChart3 {...props} />;
    case 'Settings':
      return <Settings {...props} />;
    default:
      return <HelpCircle {...props} />;
  }
};
