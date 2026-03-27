import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  Circle,
  Clock,
  Users,
  FileText,
  FlaskConical,
  CheckSquare,
  Plus,
  ChevronRight,
  BarChart3,
  Calendar,
  Download,
  Lock,
  KeyRound,
  Eye,
  LogOut,
  ShieldAlert,
  RefreshCw,
} from "lucide-react";

// --- GOOGLE SHEETS API URL ---
// https://script.google.com/macros/s/AKfycbysFnuQKAFiSvIUF2QHJi0o-nhRYsfCU6koDcxU4ADmVGICuEzR8_iwAKJXyKk6CRQW/exec
const GOOGLE_WEB_APP_URL = "YAHAN_APNA_URL_DAALEIN";

// --- INITIAL MOCK DATA (Jab tak sheet se data na aaye) ---
const INITIAL_PRODUCTS = [
  { id: 1, name: "Aloe Face Wash V3", status: "Trial Phase", progress: 45 },
  { id: 2, name: "Herbal Shampoo V2", status: "Licensing", progress: 80 },
  { id: 3, name: "Vitamin C Serum", status: "Costing", progress: 15 },
];

const INITIAL_TASKS_STATE = {
  1: {
    t1: { completed: true, date: "2026-03-20" },
    t2: { completed: true, date: "2026-03-21" },
    t3: { completed: true, date: "2026-03-21" },
    t4: { completed: true, date: "2026-03-22" },
    t8: { completed: true, date: "2026-03-23" },
    t13: { completed: false, expectedDate: "2026-03-20" },
  },
  2: {
    t1: { completed: true, date: "2026-03-01" },
    t2: { completed: true, date: "2026-03-02" },
    t3: { completed: true, date: "2026-03-02" },
    t15: { completed: true, date: "2026-03-05" },
    t16: { completed: true, date: "2026-03-10" },
    t17: { completed: true, date: "2026-03-15" },
  },
  3: { t1: { completed: true, date: "2026-03-26" } },
};

const ROLES = [
  "Atul",
  "Anuj & Rajesh",
  "Malti Ma'am",
  "Sachin",
  "Yogesh & Jaishree",
  "Jaishree",
  "Deepak",
  "Ravi, Jaishree, Deepak",
  "Mushir & Rajesh Dhyani",
  "Dr. Priyank",
];

const MASTER_TASKS = [
  { id: "t1", role: "Atul", desc: "Decided to work on formulation" },
  {
    id: "t2",
    role: "Anuj & Rajesh",
    desc: "Shared formulation - Malti Ma'am (Costing)",
  },
  {
    id: "t3",
    role: "Anuj & Rajesh",
    desc: "Shared formulation - Dr. Priyank (Licensing)",
  },
  {
    id: "t4",
    role: "Anuj & Rajesh",
    desc: "Shared formulation - Yogesh Patel (Trial)",
  },
  {
    id: "t5",
    role: "Anuj & Rajesh",
    desc: "Shared label ingredients (Label purpose)",
  },
  {
    id: "t6",
    role: "Malti Ma'am",
    desc: "Costing completed and informed Atul",
  },
  {
    id: "t7",
    role: "Sachin",
    desc: "Checked raw material availability for trial",
  },
  {
    id: "t8",
    role: "Yogesh & Jaishree",
    desc: "Planned trial and finalized date",
  },
  { id: "t9", role: "Jaishree", desc: "Raised indent for raw materials" },
  { id: "t10", role: "Deepak", desc: "Created batch card format" },
  {
    id: "t11",
    role: "Jaishree",
    desc: "Informed Ravi upon RM arrival on floor",
  },
  {
    id: "t12",
    role: "Ravi, Jaishree, Deepak",
    desc: "Completed batch manufacturing",
  },
  {
    id: "t13",
    role: "Mushir & Rajesh Dhyani",
    desc: "Initial testing done & placed for stability (20-25 days)",
  },
  {
    id: "t14",
    role: "Mushir & Rajesh Dhyani",
    desc: "Updated bulk final status (After 20-25 days)",
  },
  { id: "t15", role: "Dr. Priyank", desc: "Received formula for licensing" },
  {
    id: "t16",
    role: "Dr. Priyank",
    desc: "Prepared license document for authority",
  },
  { id: "t17", role: "Dr. Priyank", desc: "Submitted to drug office" },
  { id: "t18", role: "Dr. Priyank", desc: "Received initial approval" },
  { id: "t19", role: "Dr. Priyank", desc: "Submitted to Dehradun office" },
  { id: "t20", role: "Dr. Priyank", desc: "Final License Approved & Received" },
  { id: "t21", role: "Sachin", desc: "Decided to start regular production" },
];

export default function App() {
  // System State
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(ROLES[0]);
  const [loginPin, setLoginPin] = useState("");
  const [loginError, setLoginError] = useState("");
  const [pinsDB, setPinsDB] = useState({});

  // App State
  const [activeTab, setActiveTab] = useState("dashboard");
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [tasksState, setTasksState] = useState(INITIAL_TASKS_STATE);
  const [selectedProductId, setSelectedProductId] = useState(1);
  const [newProductName, setNewProductName] = useState("");

  // Modal States
  const [showPinChange, setShowPinChange] = useState(false);
  const [newPinInput, setNewPinInput] = useState("");
  const [showAdminView, setShowAdminView] = useState(false);

  // 1. Fetch Realtime Data from Google Sheets
  const fetchGoogleSheetData = async () => {
    if (GOOGLE_WEB_APP_URL === "YAHAN_APNA_URL_DAALEIN") {
      // Demo mode if URL is not set
      initDefaultPins();
      setIsDataLoaded(true);
      return;
    }

    setIsSyncing(true);
    try {
      const response = await fetch(GOOGLE_WEB_APP_URL);
      const data = await response.json();

      if (data.products && data.products.length > 0) {
        setProducts(data.products);
        setTasksState(data.tasksState || {});
        // Ensure selected product exists
        if (!data.products.find((p) => p.id === selectedProductId)) {
          setSelectedProductId(data.products[0].id);
        }
      } else {
        // First time setup - push initial data to sheet
        saveToGoogleSheet(INITIAL_PRODUCTS, INITIAL_TASKS_STATE);
      }

      if (data.pinsDB) {
        setPinsDB(data.pinsDB);
      } else {
        initDefaultPins();
      }
    } catch (error) {
      console.error("Error fetching data from Google Sheets:", error);
      alert("Internet connection check karein ya URL verify karein.");
    } finally {
      setIsSyncing(false);
      setIsDataLoaded(true);
    }
  };

  const initDefaultPins = () => {
    const defaultPins = {};
    ROLES.forEach((r) => (defaultPins[r] = "12345"));
    setPinsDB(defaultPins);
    if (GOOGLE_WEB_APP_URL !== "YAHAN_APNA_URL_DAALEIN") {
      savePinsToGoogleSheet(defaultPins);
    }
  };

  useEffect(() => {
    fetchGoogleSheetData();
  }, []);

  // Sync Progress dynamically when tasksState changes
  useEffect(() => {
    if (products.length === 0) return;

    const updatedProducts = products.map((p) => {
      const pTasks = tasksState[p.id] || {};
      const completedCount = Object.keys(pTasks).filter(
        (k) => pTasks[k].completed
      ).length;
      const progress = Math.round((completedCount / MASTER_TASKS.length) * 100);

      let status = "Initiated";
      if (pTasks["t20"]?.completed) status = "Ready for Production";
      else if (pTasks["t17"]?.completed) status = "Licensing";
      else if (pTasks["t13"]?.completed) status = "QC & Stability";
      else if (pTasks["t12"]?.completed) status = "Batch Created";
      else if (pTasks["t8"]?.completed) status = "Trial Phase";
      else if (pTasks["t2"]?.completed) status = "Formulation Shared";

      return { ...p, progress, status };
    });

    const isDifferent =
      JSON.stringify(products) !== JSON.stringify(updatedProducts);
    if (isDifferent) {
      setProducts(updatedProducts);
      saveToGoogleSheet(updatedProducts, tasksState);
    }
  }, [tasksState]);

  // --- ACTIONS ---

  const saveToGoogleSheet = async (newProducts, newTasksState) => {
    if (GOOGLE_WEB_APP_URL === "YAHAN_APNA_URL_DAALEIN") return;

    try {
      await fetch(GOOGLE_WEB_APP_URL, {
        method: "POST",
        // 'text/plain' use karna zaroori hai CORS error avoid karne ke liye
        body: JSON.stringify({
          type: "UPDATE_STATE",
          products: newProducts,
          tasksState: newTasksState,
        }),
      });
    } catch (error) {
      console.error("Error saving data:", error);
    }
  };

  const savePinsToGoogleSheet = async (newPins) => {
    if (GOOGLE_WEB_APP_URL === "YAHAN_APNA_URL_DAALEIN") return;

    try {
      await fetch(GOOGLE_WEB_APP_URL, {
        method: "POST",
        body: JSON.stringify({
          type: "UPDATE_PINS",
          pinsDB: newPins,
        }),
      });
    } catch (error) {
      console.error("Error saving pins:", error);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (pinsDB[currentUser] === loginPin) {
      setIsLoggedIn(true);
      setLoginError("");
      setLoginPin("");
    } else {
      setLoginError("Galat Password! Kripya sahi password daalein.");
    }
  };

  const handleChangePin = () => {
    if (!newPinInput.trim() || newPinInput.length < 4) {
      alert("Password kam se kam 4 character ka hona chahiye!");
      return;
    }
    const newPins = { ...pinsDB, [currentUser]: newPinInput };
    setPinsDB(newPins);
    savePinsToGoogleSheet(newPins);

    setShowPinChange(false);
    setNewPinInput("");
    alert("Aapka Password successfully change ho gaya hai!");
  };

  const handleTaskToggle = (productId, taskId) => {
    const productTasks = tasksState[productId] || {};
    const tData = productTasks[taskId] || {};
    const isCompleted = tData.completed;

    const newTasksState = {
      ...tasksState,
      [productId]: {
        ...productTasks,
        [taskId]: {
          ...tData,
          completed: !isCompleted,
          date: !isCompleted ? new Date().toLocaleDateString("en-IN") : null,
        },
      },
    };

    setTasksState(newTasksState);
    saveToGoogleSheet(products, newTasksState);
  };

  const handleSetTargetDate = (productId, taskId, dateValue) => {
    const productTasks = tasksState[productId] || {};
    const tData = productTasks[taskId] || {};

    const newTasksState = {
      ...tasksState,
      [productId]: {
        ...productTasks,
        [taskId]: { ...tData, expectedDate: dateValue },
      },
    };
    setTasksState(newTasksState);
    saveToGoogleSheet(products, newTasksState);
  };

  const handleAddProduct = () => {
    if (!newProductName.trim()) return;
    const newId = products.length
      ? Math.max(...products.map((p) => p.id)) + 1
      : 1;
    const newProducts = [
      ...products,
      { id: newId, name: newProductName, status: "Initiated", progress: 0 },
    ];
    const newTasksState = {
      ...tasksState,
      [newId]: {
        t1: { completed: true, date: new Date().toLocaleDateString("en-IN") },
      },
    };

    setProducts(newProducts);
    setTasksState(newTasksState);
    saveToGoogleSheet(newProducts, newTasksState);

    setNewProductName("");
    setSelectedProductId(newId);
  };

  const handleExportCSV = () => {
    let csvContent =
      "Product Name,Current Status,Progress %,Task Description,Role,Task Status,Completion Date,Target Date\n";

    products.forEach((product) => {
      const pTasks = tasksState[product.id] || {};

      MASTER_TASKS.forEach((task) => {
        const tData = pTasks[task.id] || {};
        let taskStatus = "Not Started";
        if (tData.completed) taskStatus = "Completed";
        else if (tData.expectedDate) taskStatus = "Ongoing/Target Set";

        const compDate = tData.completed ? tData.date : "";
        const expDate = tData.expectedDate ? tData.expectedDate : "";

        const safeProductName = `"${product.name}"`;
        const safeDesc = `"${task.desc}"`;
        const safeRole = `"${task.role}"`;

        csvContent += `${safeProductName},${product.status},${product.progress}%,${safeDesc},${safeRole},${taskStatus},${compDate},${expDate}\n`;
      });
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `Commercial_Trial_Tracker_${new Date()
        .toLocaleDateString("en-IN")
        .replace(/\//g, "-")}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getTaskStatusColor = (productTasks, index) => {
    const task = MASTER_TASKS[index];
    const taskData = productTasks[task.id] || {};

    if (taskData.completed) return "bg-green-500 border-green-600 text-white";

    if (taskData.expectedDate) {
      const expDate = new Date(taskData.expectedDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (expDate < today) return "bg-red-500 border-red-600 text-white";
      return "bg-yellow-400 border-yellow-500 text-gray-800";
    }

    const firstIncompleteIndex = MASTER_TASKS.findIndex(
      (t) => !productTasks[t.id]?.completed
    );
    if (index === firstIncompleteIndex)
      return "bg-yellow-400 border-yellow-500 text-gray-800";

    return "bg-white border-gray-200 border text-gray-400";
  };

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0];

  // --- RENDERING VIEWS ---

  if (!isDataLoaded) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-[#2c3e50]">
        <RefreshCw className="animate-spin text-[#27ae60] mb-4" size={48} />
        <h2 className="text-xl font-bold">Connecting to Database...</h2>
        <p className="text-gray-500 mt-2">
          Please wait while we sync with Google Sheets.
        </p>
      </div>
    );
  }

  // LOGIN SCREEN
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7f6] p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full border-t-4 border-[#27ae60]">
          <div className="flex justify-center mb-6 text-[#27ae60]">
            <FlaskConical size={48} />
          </div>
          <h1 className="text-2xl font-bold text-center text-[#2c3e50] mb-2">
            Commercial Trial Tracker
          </h1>
          <p className="text-center text-gray-500 mb-8 text-sm">
            Please login to access your tasks
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Your Name / Role
              </label>
              <select
                className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg px-4 py-2.5 focus:ring-[#27ae60] focus:border-[#27ae60]"
                value={currentUser}
                onChange={(e) => setCurrentUser(e.target.value)}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password (PIN)
              </label>
              <div className="relative">
                <KeyRound
                  className="absolute left-3 top-3 text-gray-400"
                  size={18}
                />
                <input
                  type="password"
                  className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg pl-10 pr-4 py-2.5 focus:ring-[#27ae60] focus:border-[#27ae60]"
                  placeholder="Enter 12345"
                  value={loginPin}
                  onChange={(e) => setLoginPin(e.target.value)}
                  required
                />
              </div>
              {loginError && (
                <p className="text-red-500 text-xs mt-1 font-medium">
                  {loginError}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="w-full bg-[#2c3e50] hover:bg-[#1a252f] text-white font-bold py-3 px-4 rounded-lg transition duration-200 mt-4 flex justify-center items-center gap-2"
            >
              <Lock size={18} /> Secure Login
            </button>
          </form>
          <div className="mt-6 text-center border-t pt-4">
            <p className="text-xs text-gray-400">
              Default password for all users is <strong>12345</strong>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // MAIN APP DASHBOARD
  return (
    <div className="min-h-screen bg-[#f4f7f6] text-gray-800 font-sans">
      {/* HEADER */}
      <header className="bg-[#2c3e50] text-white p-4 shadow-md flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <FlaskConical className="text-[#27ae60]" size={28} />
          <h1 className="text-xl font-bold tracking-wide">
            Commercial Trial Tracker
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* REFRESH BUTTON */}
          <button
            onClick={fetchGoogleSheetData}
            disabled={isSyncing}
            className={`bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded flex items-center gap-1.5 text-sm font-medium transition-colors ${
              isSyncing ? "opacity-50 cursor-not-allowed" : ""
            }`}
            title="Get latest updates"
          >
            <RefreshCw size={16} className={isSyncing ? "animate-spin" : ""} />
            {isSyncing ? "Syncing..." : "Sync Updates"}
          </button>

          {currentUser === "Anuj & Rajesh" && (
            <button
              onClick={() => setShowAdminView(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded flex items-center gap-1.5 text-sm font-medium transition-colors"
            >
              <ShieldAlert size={16} /> Passwords
            </button>
          )}

          <button
            onClick={handleExportCSV}
            className="bg-[#27ae60] hover:bg-[#219a52] text-white px-3 py-1.5 rounded flex items-center gap-1.5 text-sm font-medium transition-colors"
          >
            <Download size={16} /> Save Report
          </button>

          <div className="hidden sm:block h-6 w-px bg-gray-500 mx-1"></div>

          <div className="flex items-center gap-2 bg-[#34495e] px-3 py-1.5 rounded border border-gray-600">
            <span className="text-sm font-medium text-gray-200">
              {currentUser}
            </span>
            <button
              onClick={() => setShowPinChange(true)}
              title="Change Password"
              className="text-gray-400 hover:text-white ml-2"
            >
              <KeyRound size={16} />
            </button>
            <button
              onClick={() => setIsLoggedIn(false)}
              title="Logout"
              className="text-gray-400 hover:text-red-400 ml-2 border-l border-gray-500 pl-2"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* NAVIGATION */}
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex gap-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center gap-2 pb-1 whitespace-nowrap ${
            activeTab === "dashboard"
              ? "text-[#27ae60] border-b-2 border-[#27ae60] font-semibold"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <BarChart3 size={18} /> Dashboard
        </button>
        <button
          onClick={() => setActiveTab("my-tasks")}
          className={`flex items-center gap-2 pb-1 whitespace-nowrap ${
            activeTab === "my-tasks"
              ? "text-[#27ae60] border-b-2 border-[#27ae60] font-semibold"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <CheckSquare size={18} /> My Pending Tasks
        </button>
        <button
          onClick={() => setActiveTab("products")}
          className={`flex items-center gap-2 pb-1 whitespace-nowrap ${
            activeTab === "products"
              ? "text-[#27ae60] border-b-2 border-[#27ae60] font-semibold"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <FileText size={18} /> All Products
        </button>
      </nav>

      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* DASHBOARD TAB */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-[#27ae60]">
                <p className="text-gray-500 text-xs sm:text-sm">
                  Total Formulations
                </p>
                <h3 className="text-xl sm:text-2xl font-bold">
                  {products.length}
                </h3>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
                <p className="text-gray-500 text-xs sm:text-sm">
                  In Trial Phase
                </p>
                <h3 className="text-xl sm:text-2xl font-bold">
                  {
                    products.filter(
                      (p) =>
                        p.status === "Trial Phase" ||
                        p.status === "Batch Created"
                    ).length
                  }
                </h3>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-orange-500">
                <p className="text-gray-500 text-xs sm:text-sm">
                  In QC / Stability
                </p>
                <h3 className="text-xl sm:text-2xl font-bold">
                  {products.filter((p) => p.status === "QC & Stability").length}
                </h3>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-purple-500">
                <p className="text-gray-500 text-xs sm:text-sm">
                  Licensing Process
                </p>
                <h3 className="text-xl sm:text-2xl font-bold">
                  {products.filter((p) => p.status === "Licensing").length}
                </h3>
              </div>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm overflow-x-auto">
              <div className="flex justify-between items-end mb-6 min-w-[600px]">
                <h2 className="text-lg font-bold text-[#2c3e50]">
                  Project Timeline Chart
                </h2>
                <div className="flex gap-4 text-[10px] sm:text-xs font-medium">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-green-500 rounded-sm"></div>{" "}
                    Completed
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-yellow-400 rounded-sm"></div>{" "}
                    Ongoing
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-red-500 rounded-sm"></div>{" "}
                    Overdue
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-white border border-gray-300 rounded-sm"></div>{" "}
                    Not Started
                  </div>
                </div>
              </div>

              <div className="space-y-6 min-w-[600px]">
                {products.map((product) => {
                  const pTasks = tasksState[product.id] || {};
                  return (
                    <div key={product.id}>
                      <div className="flex justify-between items-center text-sm mb-2">
                        <span className="font-semibold w-1/4 truncate pr-4">
                          {product.name}
                        </span>
                        <div className="w-3/4 flex gap-[2px]">
                          {MASTER_TASKS.map((task, index) => {
                            const colorClass = getTaskStatusColor(
                              pTasks,
                              index
                            );
                            return (
                              <div
                                key={task.id}
                                title={`${task.desc} (${task.role})`}
                                className={`h-16 flex-1 rounded-sm border-b-2 cursor-pointer hover:opacity-80 transition-opacity p-[2px] flex items-center justify-center overflow-hidden ${colorClass}`}
                              >
                                <span
                                  className="text-[8px] sm:text-[9px] leading-[10px] sm:leading-tight text-center line-clamp-4 font-medium"
                                  style={{ wordBreak: "break-word" }}
                                >
                                  {task.desc}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* MY TASKS TAB */}
        {activeTab === "my-tasks" && (
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-[#e8f6ef] p-3 rounded-full text-[#27ae60]">
                <Users size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#2c3e50]">
                  Tasks for {currentUser}
                </h2>
                <p className="text-sm text-gray-500">
                  Complete your steps or set target dates.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {products.map((product) => {
                const myTasks = MASTER_TASKS.filter(
                  (t) => t.role === currentUser
                );
                const productTasks = tasksState[product.id] || {};

                if (myTasks.length === 0) return null;

                return (
                  <div
                    key={product.id}
                    className="border border-gray-200 rounded-lg overflow-hidden"
                  >
                    <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                      <h3 className="font-bold text-[#2c3e50]">
                        {product.name}
                      </h3>
                      <span className="text-xs px-2 py-1 bg-gray-200 text-gray-700 rounded-full">
                        {product.status}
                      </span>
                    </div>
                    <div className="p-0">
                      {myTasks.map((task) => {
                        const tData = productTasks[task.id] || {};
                        const isDone = tData.completed;

                        return (
                          <div
                            key={task.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-start sm:items-center gap-3 mb-3 sm:mb-0">
                              <button
                                onClick={() =>
                                  handleTaskToggle(product.id, task.id)
                                }
                                className={`mt-1 sm:mt-0 ${
                                  isDone
                                    ? "text-[#27ae60]"
                                    : "text-gray-300 hover:text-gray-400"
                                }`}
                              >
                                {isDone ? (
                                  <CheckCircle2 size={24} />
                                ) : (
                                  <Circle size={24} />
                                )}
                              </button>
                              <div>
                                <span
                                  className={`block font-medium ${
                                    isDone
                                      ? "text-gray-400 line-through"
                                      : "text-gray-700"
                                  }`}
                                >
                                  {task.desc}
                                </span>
                                {isDone && (
                                  <span className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                                    <Clock size={12} /> Completed on{" "}
                                    {tData.date}
                                  </span>
                                )}
                              </div>
                            </div>

                            {!isDone && (
                              <div className="flex items-center gap-2 sm:ml-4 bg-white p-2 border border-gray-200 rounded text-sm shadow-sm">
                                <Calendar size={16} className="text-gray-400" />
                                <span className="text-gray-500 text-xs font-medium">
                                  Target:
                                </span>
                                <input
                                  type="date"
                                  className="outline-none text-gray-700 text-xs bg-transparent cursor-pointer"
                                  value={tData.expectedDate || ""}
                                  onChange={(e) =>
                                    handleSetTargetDate(
                                      product.id,
                                      task.id,
                                      e.target.value
                                    )
                                  }
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {products.every(
                (p) =>
                  MASTER_TASKS.filter((t) => t.role === currentUser).length ===
                  0
              ) && (
                <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-lg">
                  Aapke liye abhi koi task assign nahi hai.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ALL PRODUCTS TAB */}
        {activeTab === "products" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white border border-gray-200 rounded-lg shadow-sm h-[600px] flex flex-col">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h2 className="font-bold text-[#2c3e50] mb-3">
                  Formulations List
                </h2>
                {currentUser === "Atul" && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="New Formulation Name..."
                      className="w-full text-sm px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#27ae60]"
                      value={newProductName}
                      onChange={(e) => setNewProductName(e.target.value)}
                    />
                    <button
                      onClick={handleAddProduct}
                      className="bg-[#27ae60] text-white p-2 rounded hover:bg-[#219a52]"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex-1 overflow-y-auto">
                {products.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => setSelectedProductId(product.id)}
                    className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer flex justify-between items-center ${
                      selectedProductId === product.id
                        ? "bg-blue-50 border-l-4 border-l-blue-500"
                        : ""
                    }`}
                  >
                    <div>
                      <h4
                        className={`font-semibold text-sm ${
                          selectedProductId === product.id
                            ? "text-blue-700"
                            : "text-gray-800"
                        }`}
                      >
                        {product.name}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1">
                        {product.status}
                      </p>
                    </div>
                    <ChevronRight
                      size={18}
                      className={`${
                        selectedProductId === product.id
                          ? "text-blue-500"
                          : "text-gray-400"
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6 overflow-y-auto h-[600px] border border-gray-200">
              {selectedProduct ? (
                <>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2c3e50] mb-2">
                    {selectedProduct.name} - Timeline
                  </h2>
                  <p className="text-sm text-gray-500 mb-6 border-b border-gray-100 pb-4">
                    Current Status:{" "}
                    <span className="font-semibold text-[#27ae60]">
                      {selectedProduct.status}
                    </span>
                  </p>

                  <div className="relative border-l-2 border-gray-200 ml-3 space-y-6 pb-6">
                    {MASTER_TASKS.map((task, index) => {
                      const pTasks = tasksState[selectedProduct.id] || {};
                      const tData = pTasks[task.id] || {};
                      const isDone = tData.completed;
                      const hasTarget = !isDone && tData.expectedDate;

                      return (
                        <div key={task.id} className="relative pl-6">
                          <div
                            className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 ${
                              isDone
                                ? "bg-[#27ae60] border-[#27ae60]"
                                : "bg-white border-gray-300"
                            }`}
                          ></div>
                          <div className="bg-gray-50 rounded p-3 border border-gray-100 shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                              <div>
                                <p
                                  className={`font-semibold text-sm ${
                                    isDone ? "text-gray-700" : "text-gray-500"
                                  }`}
                                >
                                  {task.desc}
                                </p>
                                <p className="text-xs text-[#2980b9] font-medium mt-1">
                                  Role: {task.role}
                                </p>
                              </div>
                              <div className="text-left sm:text-right">
                                {isDone ? (
                                  <span className="text-xs bg-[#e8f6ef] text-[#27ae60] px-2 py-1 rounded inline-flex items-center justify-start sm:justify-end gap-1">
                                    <CheckCircle2 size={12} /> Done on{" "}
                                    {tData.date}
                                  </span>
                                ) : (
                                  <span className="text-xs bg-gray-200 text-gray-500 px-2 py-1 rounded inline-block">
                                    Pending
                                  </span>
                                )}
                                {hasTarget && (
                                  <p className="text-[10px] text-orange-600 mt-2 font-medium">
                                    Target: {tData.expectedDate}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  Select a product to view timeline
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* CHANGE PIN MODAL */}
      {showPinChange && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-xl">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <KeyRound size={20} className="text-[#2c3e50]" /> Change Password
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Naya password daalein (Kam se kam 4 akshar)
            </p>
            <input
              type="text"
              className="w-full border border-gray-300 rounded p-2 mb-4 focus:border-[#27ae60] outline-none"
              placeholder="Enter new PIN"
              value={newPinInput}
              onChange={(e) => setNewPinInput(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowPinChange(false)}
                className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleChangePin}
                className="px-4 py-2 bg-[#27ae60] text-white rounded hover:bg-[#219a52]"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN PASSWORDS MODAL (Only for Anuj & Rajesh) */}
      {showAdminView && currentUser === "Anuj & Rajesh" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
              <h3 className="text-lg font-bold flex items-center gap-2 text-purple-700">
                <ShieldAlert size={20} /> Admin: Team Passwords
              </h3>
              <button
                onClick={() => setShowAdminView(false)}
                className="text-gray-500 hover:text-black font-bold"
              >
                ✕
              </button>
            </div>
            <div className="overflow-y-auto flex-1">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-700 bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 rounded-tl">Team Member / Role</th>
                    <th className="px-4 py-2 rounded-tr">Current Password</th>
                  </tr>
                </thead>
                <tbody>
                  {ROLES.map((r) => (
                    <tr key={r} className="border-b">
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {r}
                      </td>
                      <td className="px-4 py-3 text-purple-600 font-mono tracking-widest">
                        {pinsDB[r] || "12345"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 text-xs text-gray-500 text-center">
              *Sirf Admin (Anuj & Rajesh) is screen ko dekh sakte hain.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
