'use client';

import { useState, useEffect } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Users, Settings, Briefcase, UserPlus, Store } from 'lucide-react';
import { User } from '@/lib/types';

export default function SettingsTab() {
  const { 
    settings, updateSettings, 
    requesters, addRequester, deleteRequester, 
    vendors, addVendor, deleteVendor,
    users, addUser, deleteUser, currentUser 
  } = useAppContext();
  
  const [sysName, setSysName] = useState(settings.systemName);
  const [schName, setSchName] = useState(settings.schoolName);
  const [schAddress, setSchAddress] = useState(settings.schoolAddress || '');
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || '');
  
  const [newBudget, setNewBudget] = useState('');
  const [rName, setRName] = useState('');
  
  const [vName, setVName] = useState('');
  const [vTaxId, setVTaxId] = useState('');
  const [vAddress, setVAddress] = useState('');
  
  const [uName, setUName] = useState('');
  const [uRole, setURole] = useState<User['role']>('requester');
  
  const [msg, setMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    setSysName(settings.systemName);
    setSchName(settings.schoolName);
    setSchAddress(settings.schoolAddress || '');
    setLogoUrl(settings.logoUrl || '');
  }, [settings]);

  const showMsg = (text: string, type: 'success' | 'error') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const handleSaveSystemInfo = async () => {
    if (!sysName.trim() || !schName.trim()) {
      showMsg('กรุณากรอกข้อมูลให้ครบถ้วน', 'error');
      return;
    }
    try {
      await updateSettings({ 
        systemName: sysName.trim(), 
        schoolName: schName.trim(),
        schoolAddress: schAddress.trim(),
        logoUrl: logoUrl.trim()
      });
      showMsg('บันทึกข้อมูลระบบแล้ว', 'success');
    } catch (e) {
      showMsg('เกิดข้อผิดพลาดในการบันทึก', 'error');
    }
  };

  const handleAddBudget = async () => {
    if (!newBudget.trim()) return;
    if (settings.budgetTypes.includes(newBudget.trim())) {
      showMsg('ประเภทงบนี้มีอยู่แล้ว', 'error');
      return;
    }
    try {
      await updateSettings({ budgetTypes: [...settings.budgetTypes, newBudget.trim()] });
      setNewBudget('');
      showMsg('เพิ่มประเภทงบแล้ว', 'success');
    } catch (e) {
      showMsg('เกิดข้อผิดพลาด', 'error');
    }
  };

  const handleDeleteBudget = async (budget: string) => {
    if (confirm(`ต้องการลบประเภทงบ "${budget}"?`)) {
      try {
        await updateSettings({ budgetTypes: settings.budgetTypes.filter(b => b !== budget) });
      } catch (e) {
        showMsg('เกิดข้อผิดพลาด', 'error');
      }
    }
  };

  const handleAddRequester = async () => {
    if (!rName.trim()) return;
    try {
      await addRequester({ name: rName.trim() });
      setRName('');
      showMsg('เพิ่มผู้เบิกแล้ว', 'success');
    } catch (e) {
      showMsg('เกิดข้อผิดพลาด', 'error');
    }
  };

  const handleDeleteRequester = async (id: string) => {
    if (currentUser?.role === 'requester') {
      alert('คุณไม่มีสิทธิ์ลบข้อมูลผู้เบิก');
      return;
    }
    if (confirm('ต้องการลบผู้เบิกนี้?')) {
      try {
        await deleteRequester(id);
      } catch (e) {
        showMsg('เกิดข้อผิดพลาด', 'error');
      }
    }
  };

  const handleAddVendor = async () => {
    if (!vName.trim() || !vTaxId.trim()) {
      showMsg('กรุณากรอกชื่อร้านค้าและเลขผู้เสียภาษี', 'error');
      return;
    }
    try {
      await addVendor({ 
        name: vName.trim(), 
        taxId: vTaxId.trim(), 
        address: vAddress.trim() 
      });
      setVName('');
      setVTaxId('');
      setVAddress('');
      showMsg('เพิ่มร้านค้าแล้ว', 'success');
    } catch (e) {
      showMsg('เกิดข้อผิดพลาด', 'error');
    }
  };

  const handleDeleteVendor = async (id: string) => {
    if (currentUser?.role === 'requester') {
      alert('คุณไม่มีสิทธิ์ลบข้อมูลร้านค้า');
      return;
    }
    if (confirm('ต้องการลบร้านค้านี้?')) {
      try {
        await deleteVendor(id);
      } catch (e) {
        showMsg('เกิดข้อผิดพลาด', 'error');
      }
    }
  };

  const handleAddUser = async () => {
    if (!uName.trim()) {
      showMsg('กรุณากรอกชื่อผู้ใช้', 'error');
      return;
    }
    try {
      const initials = uName.trim().substring(0, 2);
      const colors = [
        'bg-blue-500/20 text-blue-300', 
        'bg-purple-500/20 text-purple-300', 
        'bg-emerald-500/20 text-emerald-300', 
        'bg-amber-500/20 text-amber-300', 
        'bg-pink-500/20 text-pink-300'
      ];
      const color = colors[Math.floor(Math.random() * colors.length)];
      
      await addUser({ name: uName.trim(), role: uRole, initials, color });
      setUName('');
      showMsg('เพิ่มผู้ใช้งานแล้ว', 'success');
    } catch (e) {
      showMsg('เกิดข้อผิดพลาด', 'error');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (currentUser?.role !== 'admin') {
      alert('เฉพาะผู้อำนวยการ (admin) เท่านั้นที่สามารถลบผู้ใช้งานได้');
      return;
    }
    if (users.length <= 1) {
      alert('ต้องมีผู้ใช้งานอย่างน้อย 1 คนในระบบ');
      return;
    }
    if (confirm('ต้องการลบผู้ใช้งานนี้?')) {
      try {
        await deleteUser(id);
      } catch (e) {
        showMsg('เกิดข้อผิดพลาด', 'error');
      }
    }
  };

  return (
    <section className="fade-up space-y-4">
      {msg.text && (
        <div className={`p-3 rounded-lg text-sm text-center ${msg.type === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
          {msg.text}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        {/* System Info */}
        <div className="bg-[#1a1a35] rounded-xl p-5 border border-[#2a2a4a]">
          <h3 className="text-base font-bold text-amber-300 mb-4 flex items-center">
            <Settings className="w-4 h-4 mr-1" /> ข้อมูลระบบทั่วไป
          </h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">ชื่อระบบ</label>
              <input 
                value={sysName} onChange={e => setSysName(e.target.value)}
                type="text" 
                className="w-full bg-[#12122a] border border-[#3a3a5c] rounded-lg px-3 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none" 
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">ชื่อโรงเรียน/องค์กร</label>
              <input 
                value={schName} onChange={e => setSchName(e.target.value)}
                type="text" 
                className="w-full bg-[#12122a] border border-[#3a3a5c] rounded-lg px-3 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none" 
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">ที่อยู่โรงเรียน/องค์กร</label>
              <textarea 
                value={schAddress} onChange={e => setSchAddress(e.target.value)}
                className="w-full bg-[#12122a] border border-[#3a3a5c] rounded-lg px-3 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none" 
                rows={2}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">ลิงค์โลโก้โรงเรียน (URL)</label>
              <input 
                value={logoUrl} onChange={e => setLogoUrl(e.target.value)}
                type="text" 
                className="w-full bg-[#12122a] border border-[#3a3a5c] rounded-lg px-3 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none" 
                placeholder="https://example.com/logo.png"
              />
            </div>
            <button 
              onClick={handleSaveSystemInfo}
              className="w-full bg-amber-500/20 text-amber-300 py-2 rounded-lg hover:bg-amber-500/30 transition text-sm font-medium"
            >
              บันทึกข้อมูลระบบ
            </button>
          </div>
        </div>

        {/* Budget Types */}
        <div className="bg-[#1a1a35] rounded-xl p-5 border border-[#2a2a4a]">
          <h3 className="text-base font-bold text-amber-300 mb-4 flex items-center">
            <Briefcase className="w-4 h-4 mr-1" /> ประเภทเงินงบประมาณ
          </h3>
          <div className="flex gap-2 mb-3">
            <input 
              value={newBudget} onChange={e => setNewBudget(e.target.value)}
              type="text" 
              className="flex-1 bg-[#12122a] border border-[#3a3a5c] rounded-lg px-3 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none" 
              placeholder="เพิ่มประเภทงบใหม่" 
            />
            <button 
              onClick={handleAddBudget} 
              className="bg-amber-500/20 text-amber-300 px-3 rounded-lg hover:bg-amber-500/30 transition text-sm"
            >
              +
            </button>
          </div>
          <div className="space-y-1 max-h-48 overflow-auto pr-1 custom-scrollbar">
            {settings.budgetTypes.map(b => (
              <div key={b} className="flex items-center justify-between bg-[#12122a] rounded-lg px-3 py-2 border border-[#2a2a4a]">
                <span className="text-sm text-gray-200">{b}</span>
                <button onClick={() => handleDeleteBudget(b)} className="text-red-400 hover:text-red-300 text-xs">ลบ</button>
              </div>
            ))}
            {settings.budgetTypes.length === 0 && (
              <p className="text-xs text-gray-500 text-center py-2">ยังไม่มีประเภทงบประมาณ</p>
            )}
          </div>
        </div>

        {/* Users Management */}
        <div className="bg-[#1a1a35] rounded-xl p-5 border border-[#2a2a4a]">
          <h3 className="text-base font-bold text-amber-300 mb-4 flex items-center">
            <UserPlus className="w-4 h-4 mr-1" /> จัดการผู้ใช้งานระบบ (สลับผู้ใช้)
          </h3>
          <div className="flex gap-2 mb-3">
            <input 
              value={uName} onChange={e => setUName(e.target.value)}
              type="text" 
              className="flex-1 bg-[#12122a] border border-[#3a3a5c] rounded-lg px-3 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none" 
              placeholder="ชื่อผู้ใช้งาน" 
            />
            <select 
              value={uRole} onChange={e => setURole(e.target.value as User['role'])}
              className="w-32 bg-[#12122a] border border-[#3a3a5c] rounded-lg px-2 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none"
            >
              <option value="requester">ผู้เบิก</option>
              <option value="finance">การเงิน</option>
              <option value="admin">ผู้อำนวยการ</option>
            </select>
            <button 
              onClick={handleAddUser} 
              className="bg-amber-500/20 text-amber-300 px-3 rounded-lg hover:bg-amber-500/30 transition text-sm"
            >
              +
            </button>
          </div>
          <div className="space-y-1 max-h-48 overflow-auto pr-1 custom-scrollbar">
            {users.map(u => (
              <div key={u.id} className="flex items-center justify-between bg-[#12122a] rounded-lg px-3 py-2 border border-[#2a2a4a]">
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${u.color}`}>{u.initials}</div>
                  <div>
                    <span className="text-sm text-gray-200 block">{u.name}</span>
                    <span className="text-xs text-gray-500">{u.role === 'admin' ? 'ผู้อำนวยการ' : u.role === 'finance' ? 'การเงิน' : 'ผู้เบิก'}</span>
                  </div>
                </div>
                <button onClick={() => handleDeleteUser(u.id!)} className="text-red-400 hover:text-red-300 text-xs">ลบ</button>
              </div>
            ))}
          </div>
        </div>

        {/* Requesters */}
        <div className="bg-[#1a1a35] rounded-xl p-5 border border-[#2a2a4a]">
          <h3 className="text-base font-bold text-amber-300 mb-4 flex items-center">
            <Users className="w-4 h-4 mr-1" /> จัดการรายชื่อผู้เบิก (ในฟอร์ม)
          </h3>
          <div className="flex gap-2 mb-3">
            <input 
              value={rName} onChange={e => setRName(e.target.value)}
              type="text" 
              className="flex-1 bg-[#12122a] border border-[#3a3a5c] rounded-lg px-3 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none" 
              placeholder="ชื่อผู้เบิก" 
            />
            <button 
              onClick={handleAddRequester} 
              className="bg-amber-500/20 text-amber-300 px-3 rounded-lg hover:bg-amber-500/30 transition text-sm"
            >
              +
            </button>
          </div>
          <div className="space-y-1 max-h-48 overflow-auto pr-1 custom-scrollbar">
            {requesters.map(r => (
              <div key={r.id} className="flex items-center justify-between bg-[#12122a] rounded-lg px-3 py-2 border border-[#2a2a4a]">
                <span className="text-sm text-gray-200">{r.name}</span>
                <button onClick={() => handleDeleteRequester(r.id!)} className="text-red-400 hover:text-red-300 text-xs">ลบ</button>
              </div>
            ))}
            {requesters.length === 0 && (
              <p className="text-xs text-gray-500 text-center py-2">ยังไม่มีรายชื่อผู้เบิก</p>
            )}
          </div>
        </div>

        {/* Vendors Management */}
        <div className="bg-[#1a1a35] rounded-xl p-5 border border-[#2a2a4a] lg:col-span-2">
          <h3 className="text-base font-bold text-amber-300 mb-4 flex items-center">
            <Store className="w-4 h-4 mr-1" /> จัดการรายชื่อร้านค้า/ผู้รับเงิน
          </h3>
          <div className="grid md:grid-cols-3 gap-3 mb-4">
            <input 
              value={vName} onChange={e => setVName(e.target.value)}
              type="text" 
              className="bg-[#12122a] border border-[#3a3a5c] rounded-lg px-3 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none" 
              placeholder="ชื่อร้านค้า" 
            />
            <input 
              value={vTaxId} onChange={e => setVTaxId(e.target.value)}
              type="text" 
              className="bg-[#12122a] border border-[#3a3a5c] rounded-lg px-3 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none" 
              placeholder="เลขผู้เสียภาษี" 
            />
            <div className="flex gap-2">
              <input 
                value={vAddress} onChange={e => setVAddress(e.target.value)}
                type="text" 
                className="flex-1 bg-[#12122a] border border-[#3a3a5c] rounded-lg px-3 py-2 text-sm text-gray-100 focus:border-amber-400 focus:outline-none" 
                placeholder="ที่อยู่ (ถ้ามี)" 
              />
              <button 
                onClick={handleAddVendor} 
                className="bg-amber-500/20 text-amber-300 px-4 rounded-lg hover:bg-amber-500/30 transition text-sm font-medium"
              >
                เพิ่มร้านค้า
              </button>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-2 max-h-64 overflow-auto pr-1 custom-scrollbar">
            {vendors.map(v => (
              <div key={v.id} className="flex items-start justify-between bg-[#12122a] rounded-lg px-3 py-2 border border-[#2a2a4a]">
                <div className="flex-1 min-w-0 mr-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-200 truncate">{v.name}</span>
                    <span className="text-[10px] bg-[#2a2a4a] text-gray-400 px-1.5 py-0.5 rounded">ID: {v.taxId}</span>
                  </div>
                  {v.address && <p className="text-xs text-gray-500 truncate mt-0.5">{v.address}</p>}
                </div>
                <button onClick={() => handleDeleteVendor(v.id!)} className="text-red-400 hover:text-red-300 text-xs mt-1">ลบ</button>
              </div>
            ))}
            {vendors.length === 0 && (
              <p className="text-xs text-gray-500 text-center py-4 col-span-2">ยังไม่มีรายชื่อร้านค้า</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
