class SampleViewHistoriesController < ApplicationController
  before_action :authenticate_user!

  def index
    histories = current_user.sample_view_histories.includes(:sample).order(last_viewed_at: :desc).limit(10)
    render json: histories.as_json(include: { sample: { only: :name } }), status: :ok
  end
end
