#!/bin/bash

# Sleemuu API デバッグテスト実行スクリプト
# 使用方法: ./run-debug-tests.sh [options]

set -e

# 色付き出力
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ヘルプ表示
show_help() {
    echo "Sleemuu API デバッグテスト実行スクリプト"
    echo ""
    echo "使用方法: $0 [options]"
    echo ""
    echo "オプション:"
    echo "  -h, --help          このヘルプを表示"
    echo "  -t, --token TOKEN   デバッグトークンを指定"
    echo "  -g, --generate      デバッグトークンを生成"
    echo "  -s, --secret SECRET トークン生成時のシークレットを指定"
    echo "  -u, --user USER     トークン生成時のユーザーIDを指定"
    echo "  -c, --config        設定ファイルを編集"
    echo "  -v, --verbose       詳細ログを有効化"
    echo ""
    echo "例:"
    echo "  $0 --generate --secret=mysecret --user=testuser"
    echo "  $0 --token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    echo "  $0 --config"
}

# ログ関数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 設定ファイルの確認
check_config() {
    if [ ! -f "debug-config.json" ]; then
        log_error "設定ファイル debug-config.json が見つかりません"
        exit 1
    fi
    
    # トークンの確認
    TOKEN=$(grep -o '"debugToken": "[^"]*"' debug-config.json | cut -d'"' -f4)
    if [ "$TOKEN" = "YOUR_DEBUG_TOKEN_HERE" ]; then
        log_warning "デバッグトークンが設定されていません"
        return 1
    fi
    
    log_success "設定ファイルの確認完了"
    return 0
}

# デバッグトークンの生成
generate_token() {
    log_info "デバッグトークンを生成中..."
    
    if [ ! -f "scripts/issue-debug-token.mjs" ]; then
        log_error "トークン生成スクリプトが見つかりません"
        exit 1
    fi
    
    # シークレットの確認
    if [ -z "$SECRET" ]; then
        if [ -n "$APP_JWT_SECRET" ]; then
            SECRET="$APP_JWT_SECRET"
        else
            log_error "シークレットが指定されていません。--secret オプションまたは APP_JWT_SECRET 環境変数を設定してください"
            exit 1
        fi
    fi
    
    # ユーザーIDの確認
    if [ -z "$USER_ID" ]; then
        USER_ID="test-user"
        log_warning "ユーザーIDが指定されていません。デフォルト値 'test-user' を使用します"
    fi
    
    # トークン生成
    TOKEN=$(node scripts/issue-debug-token.mjs --sub="$USER_ID" --secret="$SECRET")
    
    if [ $? -eq 0 ] && [ -n "$TOKEN" ]; then
        log_success "デバッグトークンが生成されました"
        
        # 設定ファイルを更新
        if [ -f "debug-config.json" ]; then
            # macOS と Linux の両方に対応
            if [[ "$OSTYPE" == "darwin"* ]]; then
                # macOS
                sed -i '' "s/\"debugToken\": \"[^\"]*\"/\"debugToken\": \"$TOKEN\"/" debug-config.json
            else
                # Linux
                sed -i "s/\"debugToken\": \"[^\"]*\"/\"debugToken\": \"$TOKEN\"/" debug-config.json
            fi
            log_success "設定ファイルが更新されました"
        fi
        
        echo "生成されたトークン: $TOKEN"
    else
        log_error "トークンの生成に失敗しました"
        exit 1
    fi
}

# 設定ファイルの編集
edit_config() {
    log_info "設定ファイルを編集中..."
    
    if [ -z "$EDITOR" ]; then
        if command -v code >/dev/null 2>&1; then
            EDITOR="code"
        elif command -v nano >/dev/null 2>&1; then
            EDITOR="nano"
        elif command -v vim >/dev/null 2>&1; then
            EDITOR="vim"
        else
            log_error "エディタが見つかりません。EDITOR 環境変数を設定するか、手動で debug-config.json を編集してください"
            exit 1
        fi
    fi
    
    $EDITOR debug-config.json
    log_success "設定ファイルの編集が完了しました"
}

# テストの実行
run_tests() {
    log_info "デバッグテストを実行中..."
    
    if [ ! -f "debug-test-script.js" ]; then
        log_error "テストスクリプト debug-test-script.js が見つかりません"
        exit 1
    fi
    
    # Node.js の確認
    if ! command -v node >/dev/null 2>&1; then
        log_error "Node.js がインストールされていません"
        exit 1
    fi
    
    # テスト実行
    if [ "$VERBOSE" = "true" ]; then
        node debug-test-script.js
    else
        node debug-test-script.js 2>&1 | grep -E "(ERROR|SUCCESS|FAIL|PASS|Overall)"
    fi
    
    if [ $? -eq 0 ]; then
        log_success "テストが完了しました"
    else
        log_error "テストの実行中にエラーが発生しました"
        exit 1
    fi
}

# メイン処理
main() {
    log_info "Sleemuu API デバッグテストスクリプトを開始します"
    
    # 引数の解析
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -t|--token)
                TOKEN="$2"
                shift 2
                ;;
            -g|--generate)
                GENERATE=true
                shift
                ;;
            -s|--secret)
                SECRET="$2"
                shift 2
                ;;
            -u|--user)
                USER_ID="$2"
                shift 2
                ;;
            -c|--config)
                edit_config
                exit 0
                ;;
            -v|--verbose)
                VERBOSE=true
                shift
                ;;
            *)
                log_error "不明なオプション: $1"
                show_help
                exit 1
                ;;
        esac
    done
    
    # トークン生成が要求された場合
    if [ "$GENERATE" = "true" ]; then
        generate_token
        exit 0
    fi
    
    # カスタムトークンが指定された場合
    if [ -n "$TOKEN" ]; then
        log_info "カスタムトークンが指定されました"
        # 設定ファイルを更新
        if [ -f "debug-config.json" ]; then
            if [[ "$OSTYPE" == "darwin"* ]]; then
                sed -i '' "s/\"debugToken\": \"[^\"]*\"/\"debugToken\": \"$TOKEN\"/" debug-config.json
            else
                sed -i "s/\"debugToken\": \"[^\"]*\"/\"debugToken\": \"$TOKEN\"/" debug-config.json
            fi
            log_success "設定ファイルが更新されました"
        fi
    fi
    
    # 設定の確認
    if ! check_config; then
        log_info "デバッグトークンを生成しますか？ (y/N)"
        read -r response
        if [[ "$response" =~ ^[Yy]$ ]]; then
            generate_token
        else
            log_error "デバッグトークンが設定されていません。テストを実行できません"
            exit 1
        fi
    fi
    
    # テストの実行
    run_tests
}

# スクリプトの実行
main "$@"
