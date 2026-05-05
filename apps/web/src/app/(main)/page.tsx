export default function WelcomePage() {
  return (
    <main className="flex flex-col flex-1 h-full items-center justify-center text-center gap-3">
      <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center">
        <svg className="w-7 h-7 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </div>
      <h2 className="text-lg font-semibold text-gray-700">何でも聞いてください</h2>
      <p className="text-sm text-gray-400 max-w-xs">
        左の「新しいチャット」ボタンからはじめましょう
      </p>
    </main>
  )
}
