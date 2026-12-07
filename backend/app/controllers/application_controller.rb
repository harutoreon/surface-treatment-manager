class ApplicationController < ActionController::API
  private

  def current_user
    return @current_user if defined?(@current_user)

    @current_user = find_user_from_token
  end

  def authenticate_user!
    return if current_user

    render json: { error: 'Unauthorized' }, status: :unauthorized
  end

  def find_user_from_token
    token = request.headers['Authorization']&.split(' ')&.last
    return nil unless token

    payload = JsonWebToken.decode(token)
    return nil unless payload

    User.find_by(id: payload[:user_id])
  end
end
