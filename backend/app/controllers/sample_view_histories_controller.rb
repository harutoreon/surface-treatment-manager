class SampleViewHistoriesController < ApplicationController
  before_action :authenticate_user!

  def index
    histories = current_user.sample_view_histories.order(last_viewed_at: :desc).limit(10)
    render json: histories, status: :ok
  end
end
