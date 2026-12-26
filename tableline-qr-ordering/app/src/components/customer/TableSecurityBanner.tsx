import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldAlert, QrCode } from 'lucide-react';
import { api } from '../../services/api';
import { RestaurantTable } from '../../types';

export const TableSecurityBanner: React.FC = () => {
  const { isTableValidated, tableValidationError, tableNumber, switchTable } = useApp();
  const [tablesList, setTablesList] = useState<RestaurantTable[]>([]);

  useEffect(() => {
    api.getTables().then(setTablesList).catch(() => {});
  }, []);

  if (isTableValidated) {
    return null;
  }

  const handleSimulateScan = async (tNum: string) => {
    const table = tablesList.find(
      (t) => t.tableNumber.padStart(2, '0') === tNum.padStart(2, '0')
    );
    if (table) {
      await switchTable(table.tableNumber, table.securityToken);
    }
  };

  return (
    <div className="bg-[#F7EEDB] border-b border-[#E4CDA8] px-4 py-2.5 text-[#5C3D12]">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
        <div className="flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-[#B57B2E] shrink-0 mt-0.5" />
          <div className="text-[12px] leading-snug">
            <span className="font-semibold text-[#3F2A0C]">
              Table QR verification:
            </span>{' '}
            <span>
              {tableValidationError || 'Select a table QR token to simulate a verified scan.'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto bg-white px-2.5 py-1.5 rounded-lg border border-[#E4CDA8]">
          <QrCode className="w-3.5 h-3.5 text-[#173D32] shrink-0" />
          <span className="text-[11px] font-medium text-[#777D77] whitespace-nowrap">
            Simulate scan:
          </span>
          <select
            value={tableNumber}
            onChange={(e) => handleSimulateScan(e.target.value)}
            className="text-[12px] font-semibold bg-transparent text-[#202722] focus:outline-none cursor-pointer"
          >
            {tablesList.map((t) => (
              <option key={t.id} value={t.tableNumber}>
                Table {t.tableNumber} ({t.section || 'Dining'})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
