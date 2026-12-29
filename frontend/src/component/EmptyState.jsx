const EmptyState = ({
    title = 'No records found',
    message = 'There is no data to display.'
}) => {

    return (
        <div className="text-center py-16 border border-dashed rounded-lg">

            <div className="text-5xl mb-4">📚</div>

            <h2 className="text-xl font-semibold">
                {title}
            </h2>

            <p className="text-gray-500 mt-2">
                {message}
            </p>

        </div>
    )
}

export default EmptyState