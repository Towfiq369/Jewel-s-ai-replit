import logoUrl from "@assets/1769_logo_1755192590431.png";

export default function ChatHeader() {
  return (
    <header className="bg-gradient-to-r from-primary to-primary-light px-4 py-4 shadow-lg">
      <div className="flex items-center space-x-4">
        <div className="w-16 h-10 bg-white rounded-lg flex items-center justify-center shadow-md p-1">
          <img 
            src={logoUrl} 
            alt="Jewel's Care Logo" 
            className="w-full h-full object-contain"
          />
        </div>
        <div className="flex-1">
          <h1 className="text-white font-bold text-xl font-bengali">জুয়েলস কেয়ার</h1>
          <p className="text-white/90 text-sm font-bengali">আপনার ধৈর্যশীল শিক্ষক</p>
        </div>
        <div className="flex items-center space-x-2 text-white/80">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-sm font-bengali">অনলাইনে</span>
        </div>
      </div>
    </header>
  );
}
