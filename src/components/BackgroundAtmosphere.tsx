export function BackgroundAtmosphere() {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[140px]"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[140px]"></div>
      <div className="absolute top-[40%] left-[35%] w-[350px] h-[350px] bg-purple-900/10 rounded-full blur-[160px]"></div>
    </div>
  );
}
