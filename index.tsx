import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Search, Grid, List, Settings, Plus, X, Upload, 
  ChevronDown, ChevronRight, User, Shield, Package, 
  LayoutTemplate, Image as ImageIcon, MoreHorizontal,
  Filter, CheckSquare, Eye, Edit3, Trash2, Box,
  Menu, Globe, CheckCircle, Clock, AlertCircle, Briefcase,
  Bell, Lock, Phone, Mail, Calendar, ArrowUpRight, ArrowLeft, ShoppingCart, Truck
} from 'lucide-react';

// --- Types ---

type FieldType = 'text' | 'number' | 'currency' | 'select' | 'dimensions' | 'cascading';
type Language = 'en' | 'zh';

interface FieldDefinition {
  id: string;
  label: string;
  type: FieldType;
  options?: string[];
  required: boolean;
}

interface DimensionValue {
  l: number;
  w: number;
  h: number;
}

interface Product {
  id: string;
  code: string;
  images: string[];
  attributes: Record<string, any>;
  createdAt: string;
  isPublic: boolean;
  ownerId: string;
  publishDate?: string;
}

type PermissionLevel = 'view' | 'edit' | 'manage' | 'none';
type ModuleName = 'products' | 'fields' | 'users' | 'settings' | 'collaboration';

interface UserRole {
  id: string;
  name: string;
  permissions: Record<ModuleName, PermissionLevel>;
}

interface User {
  id: string; // role+001
  name: string;
  roleId: string;
  email: string;
  phone: string;
  password?: string; // Mock password
}

interface Task {
  id: string;
  title: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  productCode: string;
}

interface Notification {
  id: string;
  type: 'message' | 'task';
  content: string;
  isRead: boolean;
  time: string;
}

// --- Translations ---

const TRANSLATIONS = {
  en: {
    appName: "Archive",
    myMenu: "My Menu",
    recentVisits: "Recent Visits",
    myCollaboration: "My Collaboration",
    designCenter: "Design Center",
    publicStyleLibrary: "Public Style Library",
    personalStyleLibrary: "Personal Style Library",
    customerStyles: "Customer Styles",
    configuration: "Configuration",
    fieldSettings: "Field Settings",
    permissions: "User Management",
    generalSettings: "General Settings",
    searchPlaceholder: "Search styles, fabrics, codes...",
    itemsFound: "items found",
    filter: "Filter",
    addProduct: "Add Product",
    readOnly: "Read-only mode (Viewer)",
    editProduct: "Edit Product",
    delete: "Delete",
    saveProduct: "Save Product",
    clickToUpload: "Click to upload product images",
    supports: "Supports JPG, PNG (Max 5MB)",
    fieldConfig: "Field Configuration",
    addField: "Add Field",
    userPermissions: "User List",
    demoRole: "Current User",
    task: "Task",
    status: "Status",
    date: "Date",
    relatedProduct: "Related Product",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    systemName: "System Name",
    logoUrl: "Logo URL",
    saveSettings: "Save Settings",
    publish: "Publish Selected",
    scheduledDate: "Scheduled Date",
    viewDetails: "View Full Details",
    myProfile: "My Profile",
    phone: "Phone",
    password: "Password",
    addUser: "Add User",
    deleteUser: "Delete User",
    deleteUserConfirm: "Are you sure you want to delete this user? This action cannot be undone.",
    role: "Role",
    select: "Select",
    addToCart: "Add to Cart",
    buyNow: "Buy Now",
    features: "Features",
    specs: "Specifications",
    notifications: "Notifications",
    noNotifications: "No new notifications",
    batchPublishConfirm: "Are you sure you want to publish the selected styles to the Public Library?"
  },
  zh: {
    appName: "产品档案",
    myMenu: "我的菜单",
    recentVisits: "最近访问",
    myCollaboration: "我的协作",
    designCenter: "设计中心",
    publicStyleLibrary: "公开款式库",
    personalStyleLibrary: "个人款式库",
    customerStyles: "客户款式",
    configuration: "配置中心",
    fieldSettings: "字段设置",
    permissions: "用户权限管理",
    generalSettings: "通用设置",
    searchPlaceholder: "搜索款式、面料、编号...",
    itemsFound: "条数据",
    filter: "筛选",
    addProduct: "添加产品",
    readOnly: "只读模式 (查看者)",
    editProduct: "编辑产品",
    delete: "删除",
    saveProduct: "保存产品",
    clickToUpload: "点击上传产品图片",
    supports: "支持 JPG, PNG (最大 5MB)",
    fieldConfig: "字段配置",
    addField: "添加字段",
    userPermissions: "用户列表",
    demoRole: "当前用户",
    task: "任务",
    status: "状态",
    date: "日期",
    relatedProduct: "关联产品",
    pending: "待处理",
    approved: "已批准",
    rejected: "已拒绝",
    systemName: "系统名称",
    logoUrl: "Logo 链接",
    saveSettings: "保存设置",
    publish: "批量公开",
    scheduledDate: "计划公开日期",
    viewDetails: "查看详情",
    myProfile: "我的资料",
    phone: "联系方式",
    password: "修改密码",
    addUser: "添加用户",
    deleteUser: "删除用户",
    deleteUserConfirm: "确定要删除该用户吗？此操作无法撤销。",
    role: "角色",
    select: "选择",
    addToCart: "加入购物车",
    buyNow: "立即购买",
    features: "功能特性",
    specs: "规格参数",
    notifications: "消息通知",
    noNotifications: "暂无新消息",
    batchPublishConfirm: "确定要将选中的款式发布到公开库吗？"
  }
};

// --- Mock Data ---

const ROLES: UserRole[] = [
  { 
    id: 'admin', 
    name: 'Administrator', 
    permissions: { products: 'manage', fields: 'manage', users: 'manage', settings: 'manage', collaboration: 'manage' } 
  },
  { 
    id: 'designer', 
    name: 'Designer', 
    permissions: { products: 'edit', fields: 'none', users: 'none', settings: 'view', collaboration: 'edit' } 
  },
  { 
    id: 'viewer', 
    name: 'Viewer', 
    permissions: { products: 'view', fields: 'none', users: 'none', settings: 'view', collaboration: 'view' } 
  }
];

const INITIAL_USERS: User[] = [
  { id: 'admin001', name: 'Admin User', roleId: 'admin', email: 'admin@sys.com', phone: '123-456-7890' },
  { id: 'designer001', name: 'Alice Designer', roleId: 'designer', email: 'alice@sys.com', phone: '123-456-7891' },
  { id: 'viewer001', name: 'Bob Viewer', roleId: 'viewer', email: 'bob@sys.com', phone: '123-456-7892' },
];

const INITIAL_FIELDS: FieldDefinition[] = [
  { id: 'f1', label: 'Product Name', type: 'text', required: true },
  { id: 'f2', label: 'Category', type: 'select', options: ['Backpack', 'Messenger', 'Tote', 'Luggage'], required: true },
  { id: 'f3', label: 'Price (USD)', type: 'currency', required: false },
  { id: 'f4', label: 'Dimensions (cm)', type: 'dimensions', required: false },
  { id: 'f5', label: 'Material', type: 'text', required: false },
];

const MOCK_IMAGES = [
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1491637639811-60e2756cc1c7?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1581605405669-fcdf8116543f?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80',
];

const INITIAL_PRODUCTS: Product[] = Array.from({ length: 16 }).map((_, i) => ({
  id: `p-${i}`,
  code: `SKU-${58700 + i}${['F', 'Z', 'X'][i % 3]}`,
  images: [MOCK_IMAGES[i % MOCK_IMAGES.length], MOCK_IMAGES[(i+1) % MOCK_IMAGES.length], MOCK_IMAGES[(i+2) % MOCK_IMAGES.length]],
  attributes: {
    'f1': `Urban Explorer ${i+1}`,
    'f2': ['Backpack', 'Messenger', 'Tote'][i % 3],
    'f3': 49.99 + (i * 5),
    'f4': { l: 30, w: 15, h: 45 },
    'f5': 'Polyester 600D'
  },
  createdAt: new Date().toISOString(),
  isPublic: i < 10, // First 10 public, rest private
  ownerId: i % 2 === 0 ? 'designer001' : 'admin001'
}));

const INITIAL_TASKS: Task[] = [
  { id: 't1', title: 'Review New Spring Collection', status: 'pending', date: '2024-05-20', productCode: 'SKU-58734F' },
  { id: 't2', title: 'Approve Fabric Change', status: 'approved', date: '2024-05-18', productCode: 'SKU-58763Z' },
];

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'message', content: 'Alice sent you a message about SKU-58763Z', isRead: false, time: '10 min ago' },
  { id: 'n2', type: 'task', content: 'You have a new approval task pending.', isRead: false, time: '1 hour ago' },
];

// --- Components ---

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children?: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};

const DimensionInput = ({ value, onChange, readOnly }: { value: DimensionValue, onChange: (v: DimensionValue) => void, readOnly?: boolean }) => (
  <div className="flex items-center space-x-2">
    <div className="relative flex-1">
      <input 
        type="number" 
        placeholder="L"
        readOnly={readOnly}
        value={value?.l || ''}
        onChange={(e) => onChange({ ...value, l: Number(e.target.value) })}
        className="w-full pl-6 pr-2 py-1 border rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />
      <span className="absolute left-2 top-1.5 text-xs text-gray-400">L</span>
    </div>
    <span className="text-gray-400">×</span>
    <div className="relative flex-1">
      <input 
        type="number" 
        placeholder="W"
        readOnly={readOnly}
        value={value?.w || ''}
        onChange={(e) => onChange({ ...value, w: Number(e.target.value) })}
        className="w-full pl-7 pr-2 py-1 border rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />
      <span className="absolute left-2 top-1.5 text-xs text-gray-400">W</span>
    </div>
    <span className="text-gray-400">×</span>
    <div className="relative flex-1">
      <input 
        type="number" 
        placeholder="H"
        readOnly={readOnly}
        value={value?.h || ''}
        onChange={(e) => onChange({ ...value, h: Number(e.target.value) })}
        className="w-full pl-6 pr-2 py-1 border rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />
      <span className="absolute left-2 top-1.5 text-xs text-gray-400">H</span>
    </div>
    <span className="text-xs text-gray-500">cm</span>
  </div>
);

const SidebarItem = ({ icon: Icon, label, active, onClick, indent = false }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-2 text-sm transition-colors ${
      active 
        ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' 
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
      } ${indent ? 'pl-10' : ''}`}
  >
    {Icon && <Icon size={18} />}
    <span>{label}</span>
  </button>
);

const ProductCard: React.FC<{ product: Product; onClick: (p: Product) => void, selectable?: boolean, isSelected?: boolean, onSelect?: (p: Product) => void }> = ({ product, onClick, selectable, isSelected, onSelect }) => (
  <div 
    className={`group relative bg-white border rounded-lg overflow-hidden hover:shadow-lg transition-all cursor-pointer ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
    onClick={() => onClick(product)}
  >
    {selectable && (
      <div className="absolute top-2 left-2 z-10" onClick={(e) => { e.stopPropagation(); onSelect && onSelect(product); }}>
        <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}`}>
           {isSelected && <CheckSquare size={14} className="text-white" />}
        </div>
      </div>
    )}
    <div className="aspect-square bg-gray-100 relative overflow-hidden">
      <img 
        src={product.images[0]} 
        alt={product.code} 
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
      <div className="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white text-[10px] px-1.5 py-0.5 rounded">
        2D
      </div>
    </div>
    <div className="p-3 text-center">
      <div className="font-medium text-gray-800 text-sm">{product.code}</div>
      <div className="text-xs text-gray-500 mt-1 truncate">
        {product.attributes['f1'] || 'Unnamed Product'}
      </div>
    </div>
  </div>
);

// --- Full Page Product Detail (Amazon Style) ---
const ProductDetailPage = ({ product, fields, onBack, t }: { product: Product, fields: FieldDefinition[], onBack: () => void, t: any }) => {
  const [activeImg, setActiveImg] = useState(product.images[0]);

  return (
    <div className="flex flex-col h-full bg-white overflow-y-auto">
      <div className="p-4 border-b flex items-center space-x-2">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
           <ArrowLeft size={20} />
        </button>
        <span className="font-medium text-lg">{t('designCenter')} / {product.code}</span>
      </div>
      
      <div className="flex-1 max-w-7xl mx-auto w-full p-6 lg:p-10">
        <div className="flex flex-col lg:flex-row gap-12">
           {/* Left: Images */}
           <div className="lg:w-2/5 flex flex-col-reverse lg:flex-row gap-4">
              <div className="flex lg:flex-col gap-4 overflow-auto">
                {product.images.map((img, i) => (
                  <button 
                    key={i} 
                    onMouseEnter={() => setActiveImg(img)}
                    className={`w-16 h-16 lg:w-20 lg:h-20 border rounded overflow-hidden flex-shrink-0 ${activeImg === img ? 'ring-2 ring-blue-600' : 'hover:ring-1 hover:ring-gray-300'}`}
                  >
                    <img src={img} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <div className="flex-1 aspect-[4/5] lg:aspect-square bg-gray-50 border rounded-lg overflow-hidden">
                 <img src={activeImg} className="w-full h-full object-contain mix-blend-multiply" />
              </div>
           </div>

           {/* Right: Details */}
           <div className="lg:w-3/5 space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{product.attributes['f1'] || product.code}</h1>
                <div className="text-sm text-gray-500 mt-2">Code: {product.code} | Owner: {product.ownerId}</div>
              </div>

              <div className="border-t border-b py-4">
                 <div className="text-3xl text-red-700 font-medium">
                   {product.attributes['f3'] ? `$${Number(product.attributes['f3']).toFixed(2)}` : 'N/A'}
                 </div>
                 <div className="text-sm text-green-600 mt-2 flex items-center">
                    <Truck size={16} className="mr-1" /> In Stock & Ready to Ship
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {fields.filter(f => !['f1', 'f3'].includes(f.id)).map(f => (
                   <div key={f.id}>
                     <span className="font-semibold text-gray-700 text-sm">{f.label}: </span>
                     <span className="text-gray-600 text-sm">
                        {f.type === 'dimensions' ? 
                          `${product.attributes[f.id]?.l} x ${product.attributes[f.id]?.w} x ${product.attributes[f.id]?.h} cm` :
                          product.attributes[f.id]
                        }
                     </span>
                   </div>
                ))}
              </div>

              <div className="flex gap-4 pt-4">
                 <button className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-medium py-3 rounded-full flex justify-center items-center shadow-sm">
                    <ShoppingCart className="mr-2" size={20} /> {t('addToCart')}
                 </button>
                 <button className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 rounded-full flex justify-center items-center shadow-sm">
                    {t('buyNow')}
                 </button>
              </div>

              <div className="mt-8">
                 <h3 className="text-lg font-bold border-b pb-2 mb-4">{t('features')}</h3>
                 <ul className="list-disc pl-5 space-y-2 text-gray-700 text-sm">
                    <li>Durable material construction suited for {product.attributes['f2']}</li>
                    <li>Ergonomic design with adjustable straps</li>
                    <li>Water-resistant coating</li>
                    <li>Multiple compartments for organized storage</li>
                 </ul>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

// --- Application ---

const App = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'personal_products' | 'fields' | 'permissions' | 'settings' | 'collaboration'>('products');
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [lang, setLang] = useState<Language>('zh');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  
  // Configuration State
  const [systemName, setSystemName] = useState("Archive");
  const [logoUrl, setLogoUrl] = useState("");

  // Data State
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [fields, setFields] = useState<FieldDefinition[]>(INITIAL_FIELDS);
  const [selectedPersonalProducts, setSelectedPersonalProducts] = useState<string[]>([]);
  const [publishDate, setPublishDate] = useState('');
  
  // UI State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  
  // User Management State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [newUser, setNewUser] = useState<Partial<User>>({});

  // Upload Form State
  const [newProductData, setNewProductData] = useState<Partial<Product>>({ attributes: {} });

  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[lang][key];

  const currentRole = useMemo(() => ROLES.find(r => r.id === currentUser.roleId)!, [currentUser]);

  // Permissions Helper
  const can = (action: PermissionLevel, module: ModuleName) => {
    const rolePerm = currentRole.permissions[module];
    if (rolePerm === 'manage') return true;
    if (rolePerm === 'edit' && (action === 'edit' || action === 'view')) return true;
    if (rolePerm === 'view' && action === 'view') return true;
    return false;
  };

  const handleAddProduct = (isPublic: boolean) => {
    const newProduct: Product = {
      id: `p-${Date.now()}`,
      code: `NEW-${Math.floor(Math.random() * 10000)}`,
      images: [MOCK_IMAGES[Math.floor(Math.random() * MOCK_IMAGES.length)]],
      attributes: newProductData.attributes || {},
      createdAt: new Date().toISOString(),
      isPublic: isPublic,
      ownerId: currentUser.id
    };
    setProducts([newProduct, ...products]);
    setIsUploadModalOpen(false);
    setNewProductData({ attributes: {} });
  };

  const handleBatchPublish = () => {
    if (!confirm(t('batchPublishConfirm'))) return;
    setProducts(products.map(p => 
      selectedPersonalProducts.includes(p.id) 
        ? { ...p, isPublic: true, publishDate: publishDate || new Date().toISOString() } 
        : p
    ));
    setSelectedPersonalProducts([]);
    setPublishDate('');
    setActiveTab('products');
  };

  const handleAddUser = () => {
    if (!newUser.name || !newUser.roleId) return;
    
    // Generate ID: role + 001
    const rolePrefix = newUser.roleId;
    const count = users.filter(u => u.roleId === newUser.roleId).length + 1;
    const newId = `${rolePrefix}${String(count).padStart(3, '0')}`;

    setUsers([...users, { 
      id: newId, 
      name: newUser.name!, 
      roleId: newUser.roleId!, 
      email: newUser.email || '', 
      phone: newUser.phone || '' 
    } as User]);
    setIsUserModalOpen(false);
    setNewUser({});
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm(t('deleteUserConfirm'))) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  const filteredProducts = useMemo(() => {
    let list = products.filter(p => p.code.toLowerCase().includes(searchQuery.toLowerCase()));
    if (activeTab === 'products') {
      return list.filter(p => p.isPublic);
    } else if (activeTab === 'personal_products') {
      // Admin sees all private, Designer sees own private
      if (can('manage', 'products')) return list.filter(p => !p.isPublic);
      return list.filter(p => !p.isPublic && p.ownerId === currentUser.id);
    }
    return [];
  }, [products, searchQuery, activeTab, currentUser]);

  const SidebarContent = () => (
    <>
      <div className="h-14 flex items-center px-6 border-b flex-shrink-0">
        <div className="flex items-center space-x-2 text-gray-900 font-bold text-lg truncate">
          <div className="w-8 h-8 bg-black rounded flex items-center justify-center text-white flex-shrink-0 overflow-hidden">
            {logoUrl ? <img src={logoUrl} className="w-full h-full object-cover" /> : <Box size={20} />}
          </div>
          <span>{systemName}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-1">
        <div className="px-4 pb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('myMenu')}</div>
        <SidebarItem icon={LayoutTemplate} label={t('recentVisits')} />
        <SidebarItem 
          icon={User} 
          label={t('myCollaboration')} 
          active={activeTab === 'collaboration'} 
          onClick={() => { setActiveTab('collaboration'); setIsMobileMenuOpen(false); setViewMode('list'); }}
        />
        
        <div className="pt-4 px-4 pb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('designCenter')}</div>
        
        {/* Personal Library - Only for those who can edit/manage */}
        {(can('edit', 'products') || can('manage', 'products')) && (
          <SidebarItem 
            icon={Lock} 
            label={t('personalStyleLibrary')} 
            active={activeTab === 'personal_products'} 
            onClick={() => { setActiveTab('personal_products'); setIsMobileMenuOpen(false); setViewMode('list'); }} 
          />
        )}

        <SidebarItem 
          icon={Grid} 
          label={t('publicStyleLibrary')} 
          active={activeTab === 'products'} 
          onClick={() => { setActiveTab('products'); setIsMobileMenuOpen(false); setViewMode('list'); }} 
        />
        <SidebarItem icon={Package} label={t('customerStyles')} />

        <div className="pt-4 px-4 pb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('configuration')}</div>
        
        {/* Field Settings - Admin Only */}
        {can('manage', 'fields') && (
          <SidebarItem 
            icon={Settings} 
            label={t('fieldSettings')} 
            active={activeTab === 'fields'} 
            onClick={() => { setActiveTab('fields'); setIsMobileMenuOpen(false); setViewMode('list'); }} 
          />
        )}

        <SidebarItem 
          icon={Briefcase} 
          label={t('generalSettings')} 
          active={activeTab === 'settings'} 
          onClick={() => { setActiveTab('settings'); setIsMobileMenuOpen(false); setViewMode('list'); }} 
        />

        {/* User Management - Admin Only */}
        {can('manage', 'users') && (
          <SidebarItem 
            icon={Shield} 
            label={t('permissions')} 
            active={activeTab === 'permissions'} 
            onClick={() => { setActiveTab('permissions'); setIsMobileMenuOpen(false); setViewMode('list'); }} 
          />
        )}
      </div>
    </>
  );

  if (viewMode === 'detail' && selectedProduct) {
    return (
      <ProductDetailPage 
        product={selectedProduct} 
        fields={fields} 
        onBack={() => { setViewMode('list'); setSelectedProduct(null); }}
        t={t}
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#f9fafb]">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setIsMobileMenuOpen(false)}></div>
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white shadow-xl flex flex-col z-50">
             <SidebarContent />
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r flex-col flex-shrink-0 z-10">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-14 bg-white border-b flex items-center justify-between px-4 lg:px-6 shadow-sm z-10">
          <div className="flex items-center flex-1 max-w-xl">
             <button className="lg:hidden mr-4 p-1 text-gray-600" onClick={() => setIsMobileMenuOpen(true)}>
               <Menu size={24} />
             </button>

            <div className="relative w-full max-w-xs lg:max-w-md hidden sm:block">
              <input 
                type="text" 
                placeholder={t('searchPlaceholder')} 
                className="w-full bg-gray-100 border-none rounded pl-10 pr-4 py-1.5 text-sm focus:ring-2 focus:ring-black"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-2 text-gray-400" size={16} />
            </div>
            <button className="sm:hidden text-gray-500"><Search size={20}/></button>
          </div>
          
          <div className="flex items-center space-x-2 lg:space-x-4">
            {/* Notification Bell */}
            <div className="relative">
              <button 
                className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-full relative"
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              >
                <Bell size={20} />
                <span className="absolute top-1 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border rounded-lg shadow-xl z-50">
                   <div className="p-3 border-b font-medium text-sm">{t('notifications')}</div>
                   <div className="max-h-64 overflow-y-auto">
                     {MOCK_NOTIFICATIONS.map(n => (
                       <div key={n.id} className="p-3 border-b hover:bg-gray-50 text-sm">
                         <div className="text-gray-900">{n.content}</div>
                         <div className="text-xs text-gray-400 mt-1">{n.time}</div>
                       </div>
                     ))}
                     {MOCK_NOTIFICATIONS.length === 0 && <div className="p-4 text-center text-gray-500">{t('noNotifications')}</div>}
                   </div>
                </div>
              )}
            </div>

            {/* Language Toggle */}
            <button 
              onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
              className="flex items-center space-x-1 text-xs font-medium bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded"
            >
              <Globe size={14} />
              <span>{lang === 'en' ? 'EN' : '中文'}</span>
            </button>

            {/* User Switcher */}
            <div className="hidden md:flex items-center space-x-2 bg-yellow-50 px-3 py-1 rounded border border-yellow-200">
              <span className="text-xs text-yellow-800 font-medium">{t('demoRole')}:</span>
              <select 
                className="bg-transparent text-sm font-semibold text-yellow-900 outline-none cursor-pointer"
                value={currentUser.id}
                onChange={(e) => setCurrentUser(users.find(u => u.id === e.target.value)!)}
              >
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({ROLES.find(r=>r.id===u.roleId)?.name})</option>
                ))}
              </select>
            </div>

            <div className="h-8 w-8 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
              {currentUser.name[0]}
            </div>
          </div>
        </header>

        {/* Workspace */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {/* Breadcrumb */}
          <div className="mb-6 flex items-center text-sm text-gray-500">
            <span>{t('designCenter')}</span>
            <ChevronRight size={14} className="mx-2" />
            <span className="font-semibold text-gray-900">
              {activeTab === 'products' ? t('publicStyleLibrary') : 
               activeTab === 'personal_products' ? t('personalStyleLibrary') :
               activeTab === 'fields' ? t('fieldSettings') : 
               activeTab === 'settings' ? t('generalSettings') :
               activeTab === 'collaboration' ? t('myCollaboration') :
               t('permissions')}
            </span>
          </div>

          {/* Tab Content: Products & Personal Library */}
          {(activeTab === 'products' || activeTab === 'personal_products') && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-3 rounded-lg border shadow-sm gap-3">
                <div className="text-sm text-gray-600">
                  <span className="font-medium text-gray-900">{filteredProducts.length}</span> {t('itemsFound')}
                </div>
                
                {/* Batch Publish Controls for Personal Library */}
                {activeTab === 'personal_products' && (
                  <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto">
                    <div className="flex items-center space-x-1 border rounded px-2 py-1 bg-gray-50">
                      <Calendar size={14} className="text-gray-500"/>
                      <input 
                        type="date" 
                        className="text-xs bg-transparent outline-none" 
                        value={publishDate} 
                        onChange={e => setPublishDate(e.target.value)}
                        title={t('scheduledDate')}
                      />
                    </div>
                    <button 
                      onClick={handleBatchPublish}
                      disabled={selectedPersonalProducts.length === 0}
                      className="flex items-center space-x-1 px-3 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      <ArrowUpRight size={14} /> <span>{t('publish')}</span>
                    </button>
                  </div>
                )}

                <div className="flex space-x-2 w-full sm:w-auto">
                  <button className="flex-1 sm:flex-none flex items-center justify-center space-x-1 px-3 py-1.5 border rounded text-sm hover:bg-gray-50 text-gray-600">
                    <Filter size={14} /> <span>{t('filter')}</span>
                  </button>
                  {(activeTab === 'personal_products' || (activeTab === 'products' && can('manage', 'products'))) && (
                    <button 
                      onClick={() => setIsUploadModalOpen(true)}
                      className="flex-1 sm:flex-none flex items-center justify-center space-x-1 px-3 py-1.5 bg-black text-white rounded text-sm hover:bg-gray-800 transition-colors"
                    >
                      <Plus size={14} /> <span>{t('addProduct')}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredProducts.map(product => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      onClick={setSelectedProduct}
                      selectable={activeTab === 'personal_products'}
                      isSelected={selectedPersonalProducts.includes(product.id)}
                      onSelect={(p) => {
                        if (selectedPersonalProducts.includes(p.id)) {
                          setSelectedPersonalProducts(selectedPersonalProducts.filter(id => id !== p.id));
                        } else {
                          setSelectedPersonalProducts([...selectedPersonalProducts, p.id]);
                        }
                      }}
                    />
                ))}
              </div>
            </div>
          )}

          {/* Tab Content: My Collaboration */}
          {activeTab === 'collaboration' && (
             <div className="max-w-5xl mx-auto space-y-6">
               <h2 className="text-2xl font-bold text-gray-800">{t('myCollaboration')}</h2>
               <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                 <table className="min-w-full divide-y divide-gray-200">
                   <thead className="bg-gray-50">
                     <tr>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('task')}</th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('relatedProduct')}</th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('date')}</th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('status')}</th>
                     </tr>
                   </thead>
                   <tbody className="bg-white divide-y divide-gray-200">
                     {INITIAL_TASKS.map(task => (
                       <tr key={task.id} className="hover:bg-gray-50">
                         <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{task.title}</td>
                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">{task.productCode}</td>
                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.date}</td>
                         <td className="px-6 py-4 whitespace-nowrap">
                           <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                             ${task.status === 'approved' ? 'bg-green-100 text-green-800' : 
                               task.status === 'rejected' ? 'bg-red-100 text-red-800' : 
                               'bg-yellow-100 text-yellow-800'}`}>
                             {t(task.status)}
                           </span>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
                 {INITIAL_TASKS.length === 0 && (
                   <div className="p-8 text-center text-gray-500 text-sm">No tasks assigned.</div>
                 )}
               </div>
             </div>
          )}

           {/* Tab Content: General Settings / Profile */}
           {activeTab === 'settings' && (
             <div className="max-w-4xl mx-auto space-y-6">
               <h2 className="text-2xl font-bold text-gray-800">{can('manage', 'settings') ? t('generalSettings') : t('myProfile')}</h2>
               <div className="bg-white p-6 rounded-lg border shadow-sm space-y-6">
                  {can('manage', 'settings') ? (
                    <>
                      {/* Admin View */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('systemName')}</label>
                        <input 
                          className="w-full border rounded px-3 py-2 text-sm max-w-md" 
                          value={systemName}
                          onChange={e => setSystemName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('logoUrl')}</label>
                        <div className="flex gap-4 items-start">
                          <input 
                            className="w-full border rounded px-3 py-2 text-sm max-w-md" 
                            value={logoUrl}
                            onChange={e => setLogoUrl(e.target.value)}
                            placeholder="https://example.com/logo.png"
                          />
                          <div className="w-10 h-10 border rounded bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                            {logoUrl ? <img src={logoUrl} className="w-full h-full object-cover" /> : <Box size={20} className="text-gray-400" />}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* User View */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('phone')}</label>
                        <div className="flex items-center max-w-md border rounded px-3 py-2 bg-gray-50">
                           <Phone size={16} className="text-gray-400 mr-2" />
                           <input 
                             className="w-full bg-transparent text-sm outline-none"
                             defaultValue={currentUser.phone}
                           />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('password')}</label>
                        <div className="flex items-center max-w-md border rounded px-3 py-2 bg-gray-50">
                           <Lock size={16} className="text-gray-400 mr-2" />
                           <input 
                             type="password"
                             className="w-full bg-transparent text-sm outline-none"
                             placeholder="********"
                           />
                        </div>
                      </div>
                    </>
                  )}
                  <div className="pt-4">
                     <button className="bg-black text-white px-4 py-2 rounded text-sm hover:bg-gray-800">{t('saveSettings')}</button>
                  </div>
               </div>
             </div>
           )}

           {/* Tab Content: User Management (Admin Only) */}
           {activeTab === 'permissions' && can('manage', 'users') && (
             <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-800">{t('userPermissions')}</h2>
                  <button 
                    onClick={() => setIsUserModalOpen(true)}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-black text-white rounded text-sm hover:bg-gray-800"
                  >
                    <Plus size={14} /> <span>{t('addUser')}</span>
                  </button>
                </div>

                <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('role')}</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map(u => (
                        <tr key={u.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">{u.id}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                             <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                               {ROLES.find(r => r.id === u.roleId)?.name}
                             </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div>{u.email}</div>
                            <div className="text-xs text-gray-400">{u.phone}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button 
                              onClick={() => handleDeleteUser(u.id)}
                              className="text-red-600 hover:text-red-900 ml-4"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             </div>
           )}

        </main>
      </div>

      {/* Product Preview Modal */}
      <Modal 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        title={selectedProduct ? `${selectedProduct.code} Preview` : ''}
      >
        {selectedProduct && (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-1/2 space-y-4">
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden border">
                 <img src={selectedProduct.images[0]} className="w-full h-full object-cover" alt="Main" />
              </div>
              <div className="flex space-x-3 overflow-x-auto pb-2">
                {selectedProduct.images.map((img, idx) => (
                  <button key={idx} className="w-20 h-20 flex-shrink-0 border rounded overflow-hidden hover:ring-2 hover:ring-black">
                    <img src={img} className="w-full h-full object-cover" alt={`Angle ${idx}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:w-1/2 space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{selectedProduct.code}</h3>
                <p className="text-gray-500 text-sm mt-1">Owner: {selectedProduct.ownerId}</p>
              </div>

              <div className="grid grid-cols-1 gap-y-4 bg-gray-50 p-6 rounded-xl">
                 <div className="border-b border-gray-200 pb-3">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">{t('status')}</label>
                    <div className="text-gray-900 font-medium">
                      {selectedProduct.isPublic ? 'Public Library' : 'Personal Library'}
                    </div>
                 </div>
                 {/* Show a few key attributes in preview */}
                 <div className="border-b border-gray-200 pb-3">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">Product Name</label>
                    <div className="text-gray-900 font-medium">{selectedProduct.attributes['f1']}</div>
                 </div>
              </div>

              <div className="flex space-x-3 pt-4">
                 <button 
                   onClick={() => { setSelectedProduct(null); setViewMode('detail'); setSelectedProduct(selectedProduct); }}
                   className="flex-1 bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center"
                 >
                   <Eye size={18} className="mr-2" /> {t('viewDetails')}
                 </button>
                 
                 {/* Only show delete if user has edit rights */}
                 {can('edit', 'products') && (
                    <button className="px-4 py-3 border border-red-200 text-red-600 rounded-lg hover:bg-red-50">
                      <Trash2 size={18} />
                    </button>
                 )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add User Modal */}
      <Modal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        title={t('addUser')}
      >
        <div className="space-y-4">
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
             <input className="w-full border rounded px-3 py-2 text-sm" value={newUser.name || ''} onChange={e => setNewUser({...newUser, name: e.target.value})} />
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
             <select className="w-full border rounded px-3 py-2 text-sm" value={newUser.roleId || ''} onChange={e => setNewUser({...newUser, roleId: e.target.value})}>
               <option value="">{t('select')}...</option>
               {ROLES.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
             </select>
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
             <input className="w-full border rounded px-3 py-2 text-sm" value={newUser.email || ''} onChange={e => setNewUser({...newUser, email: e.target.value})} />
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
             <input className="w-full border rounded px-3 py-2 text-sm" value={newUser.phone || ''} onChange={e => setNewUser({...newUser, phone: e.target.value})} />
          </div>
          <div className="flex justify-end pt-4">
            <button onClick={handleAddUser} className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">{t('addUser')}</button>
          </div>
        </div>
      </Modal>

      {/* Upload Modal */}
      <Modal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
        title={t('addProduct')}
      >
        <div className="space-y-6">
           <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer">
              <div className="flex justify-center mb-3">
                <ImageIcon className="text-gray-400" size={48} />
              </div>
              <p className="text-sm text-gray-600">{t('clickToUpload')}</p>
              <p className="text-xs text-gray-400 mt-1">{t('supports')}</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {fields.map(field => (
                <div key={field.id} className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  
                  {field.type === 'text' && (
                    <input 
                      type="text"
                      className="w-full border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newProductData.attributes?.[field.id] || ''}
                      onChange={e => setNewProductData({
                        ...newProductData, 
                        attributes: { ...newProductData.attributes, [field.id]: e.target.value }
                      })}
                    />
                  )}

                  {field.type === 'number' && (
                    <input 
                      type="number"
                      className="w-full border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newProductData.attributes?.[field.id] || ''}
                      onChange={e => setNewProductData({
                        ...newProductData, 
                        attributes: { ...newProductData.attributes, [field.id]: Number(e.target.value) }
                      })}
                    />
                  )}

                  {field.type === 'currency' && (
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">$</span>
                      <input 
                        type="number"
                        className="w-full border rounded pl-7 pr-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        value={newProductData.attributes?.[field.id] || ''}
                        onChange={e => setNewProductData({
                          ...newProductData, 
                          attributes: { ...newProductData.attributes, [field.id]: Number(e.target.value) }
                        })}
                      />
                    </div>
                  )}

                  {field.type === 'select' && (
                    <div className="relative">
                      <select 
                        className="w-full border rounded px-3 py-2 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={newProductData.attributes?.[field.id] || ''}
                        onChange={e => setNewProductData({
                          ...newProductData, 
                          attributes: { ...newProductData.attributes, [field.id]: e.target.value }
                        })}
                      >
                        <option value="">Select...</option>
                        {field.options?.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
                    </div>
                  )}

                  {field.type === 'dimensions' && (
                    <DimensionInput 
                      value={newProductData.attributes?.[field.id] || {l:0, w:0, h:0}}
                      onChange={val => setNewProductData({
                          ...newProductData, 
                          attributes: { ...newProductData.attributes, [field.id]: val }
                        })
                      }
                    />
                  )}
                </div>
              ))}
           </div>

           <div className="flex justify-end pt-4 border-t">
              <button 
                onClick={() => handleAddProduct(activeTab === 'products')}
                className="bg-black text-white px-6 py-2 rounded font-medium hover:bg-gray-800 transition-colors"
              >
                {t('saveProduct')} ({activeTab === 'products' ? 'Public' : 'Personal'})
              </button>
           </div>
        </div>
      </Modal>
    </div>
  );
};

// Mount
const root = createRoot(document.getElementById('root')!);
root.render(<App />);
