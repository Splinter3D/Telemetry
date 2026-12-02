set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$(dirname "$SCRIPT_DIR")")"

function _print_helper () {
    cat << EOF2
USAGE:
    $0    formats and lints all files in the project (prettier + eslint)

ARGUMENTS:
    $0 [-h|--help]     displays this message
    $0 [--check]       check formatting and lint without modifying files
    $0 [--fix]         format and auto-fix all files (default behavior)
EOF2
}

function _format_all () {
    cd "$PROJECT_ROOT"
    if [ "${CHECK_MODE:-0}" -eq 1 ]; then
        echo "Checking formatting and lint..."
        npx --no-install prettier --check . && npx --no-install eslint . && \
            echo "✓ All files are properly formatted"
    else
        echo "Formatting and fixing all files..."
        npx --no-install prettier --write . && npx --no-install eslint --fix .
        echo "✓ Formatting complete"
    fi
}

function _run () {
    if [ $# -eq 0 ]; then
        _format_all
        return 0
    fi

    for args in "$@"; do
        case $args in
            -h|--help)
                _print_helper
                exit 0
                ;;
            --check)
                CHECK_MODE=1
                _format_all
                exit 0
                ;;
            --fix)
                CHECK_MODE=0
                _format_all
                exit 0
                ;;
            *)
                echo "Unknown argument: $args"
                _print_helper
                exit 1
                ;;
        esac
    done
}
