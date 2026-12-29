

const StatCard = ({ title, value, color }) => {
  return (
    <div className="border rounded-lg p-5 shadow-md bg-white">
      <h3 className="text-lg text-gray-600">{title}</h3>
      <h2 className={`text-3xl font-bold ${color}`}>{value}</h2>
    </div>
  )
}
    
export default StatCard