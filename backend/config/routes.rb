Rails.application.routes.draw do
  root 'home#index'

  post   '/login',     to: 'sessions#create'
  delete '/logout',    to: 'sessions#destroy'
  get    '/logged_in', to: 'sessions#logged_in'

  get '/name_search',           to: 'searches#name_search'
  get '/category_search',       to: 'searches#category_search'
  get '/maker_search',          to: 'searches#maker_search'
  get '/list_search',           to: 'searches#list_search'
  get '/film_thickness_search', to: 'searches#film_thickness_search'

  get '/comments/:id', to: 'comments#comment_information', as: 'comment_information'
  get '/comments', to: 'comments#comment_list', as: 'comment_list'

  get '/sample_list',                 to: 'samples#sample_list'
  get '/sample_list_with_pagination', to: 'samples#sample_list_with_pagination'
  get '/samples/:id',                 to: 'samples#sample_information', as: 'sample_information'

  get '/maker_list', to: 'makers#maker_list'

  get '/user_list', to: 'users#user_list'
  get '/user_comment_count/user_id/:id', to: 'comments#user_comments', as: 'user_comments'

  get '/category_samples/category_id/:id', to: 'categories#category_samples', as: 'category_samples'

  resources :categories
  resources :users
  resources :departments
  resources :sample_view_histories, only: :index

  resources :makers do
    resources :samples do
      resources :comments
    end
  end
end
