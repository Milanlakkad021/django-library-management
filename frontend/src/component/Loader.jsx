const Loader = ({ message = 'Loading...' }) => {

    return (
        <div className="flex flex-col items-center justify-center py-16 gap-4">

            <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-950 rounded-full animate-spin">
            </div>

            <p className="text-gray-500">
                {message}
            </p>

        </div>
    )
}

export default Loader