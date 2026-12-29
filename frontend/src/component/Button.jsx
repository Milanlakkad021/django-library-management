const Button = ({
    children,
    type = 'button',
    variant = 'primary',
    disabled = false,
    onClick
}) => {

    const styles = {
        primary: 'bg-blue-950 text-white',
        danger: 'bg-red-600 text-white',
        success: 'bg-green-600 text-white',
        secondary: 'bg-gray-200 text-gray-800'
    }

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`px-4 py-2 rounded-lg
                font-medium transition
                hover:opacity-90
                disabled:opacity-50
                disabled:cursor-not-allowed
                ${styles[variant]}`}
        >
            {children}
        </button>
    )
}

export default Button